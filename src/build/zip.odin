package build

import "core:compress/deflate"
import "core:encoding/endian"

Zip_Entry :: struct {
	name:              string,
	method:            u16,
	compressed_size:   int,
	uncompressed_size: int,
	local_offset:      int,
}

@(private = "file")
EOCD_SIGNATURE :: 0x06054b50
@(private = "file")
CENTRAL_SIGNATURE :: 0x02014b50
@(private = "file")
LOCAL_SIGNATURE :: 0x04034b50

@(private = "file")
u16_at :: proc(data: []byte, offset: int) -> u16 {
	value, _ := endian.get_u16(data[offset:offset + 2], .Little)
	return value
}

@(private = "file")
u32_at :: proc(data: []byte, offset: int) -> u32 {
	value, _ := endian.get_u32(data[offset:offset + 4], .Little)
	return value
}

zip_entries :: proc(data: []byte, allocator := context.allocator) -> (entries: [dynamic]Zip_Entry, ok: bool) {
	if len(data) < 22 {
		return
	}

	eocd := -1
	for i := len(data) - 22; i >= max(0, len(data) - 22 - 65535); i -= 1 {
		if u32_at(data, i) == EOCD_SIGNATURE {
			eocd = i
			break
		}
	}
	if eocd < 0 {
		return
	}

	count := int(u16_at(data, eocd + 10))
	offset := int(u32_at(data, eocd + 16))
	entries = make([dynamic]Zip_Entry, 0, count, allocator)

	for _ in 0 ..< count {
		if offset + 46 > len(data) || u32_at(data, offset) != CENTRAL_SIGNATURE {
			delete(entries)
			return {}, false
		}
		name_len := int(u16_at(data, offset + 28))
		extra_len := int(u16_at(data, offset + 30))
		comment_len := int(u16_at(data, offset + 32))
		append(
			&entries,
			Zip_Entry {
				name = string(data[offset + 46:offset + 46 + name_len]),
				method = u16_at(data, offset + 10),
				compressed_size = int(u32_at(data, offset + 20)),
				uncompressed_size = int(u32_at(data, offset + 24)),
				local_offset = int(u32_at(data, offset + 42)),
			},
		)
		offset += 46 + name_len + extra_len + comment_len
	}

	return entries, true
}

zip_extract :: proc(data: []byte, entry: Zip_Entry, allocator := context.allocator) -> (content: []byte, ok: bool) {
	offset := entry.local_offset
	if offset + 30 > len(data) || u32_at(data, offset) != LOCAL_SIGNATURE {
		return
	}
	name_len := int(u16_at(data, offset + 26))
	extra_len := int(u16_at(data, offset + 28))
	start := offset + 30 + name_len + extra_len
	if start + entry.compressed_size > len(data) {
		return
	}
	stored := data[start:start + entry.compressed_size]

	switch entry.method {
	case 0:
		content = make([]byte, len(stored), allocator)
		copy(content, stored)
		return content, true
	case 8:
		output := make([dynamic]u8, allocator)
		if deflate.inflate_raw_from_bytes(&output, stored, entry.uncompressed_size) != nil {
			delete(output)
			return
		}
		return output[:], len(output) == entry.uncompressed_size
	}
	return
}
