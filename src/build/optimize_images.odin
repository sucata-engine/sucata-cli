package build

import "../common"
import "base:runtime"
import "core:c"
import "core:math"
import "core:mem"
import "core:path/filepath"
import "core:strings"
import stbi "vendor:stb/image"

JPEG_QUALITY :: 85
JPEG_QUALITY_RESIZED :: 90

Image_Report :: struct {
	path:         string,
	src_w:        int,
	src_h:        int,
	out_w:        int,
	out_h:        int,
	bytes_before: int,
	bytes_after:  int,
	resized:      bool,
	reencoded:    bool,
}

@(private = "file")
Image_Write_Buffer :: struct {
	data: [dynamic]byte,
}

@(private = "file")
write_to_buffer :: proc "c" (user: rawptr, chunk: rawptr, size: c.int) {
	context = runtime.default_context()
	buf := cast(^Image_Write_Buffer)user
	append(&buf.data, ..mem.byte_slice(chunk, int(size)))
}

@(private = "file")
has_ext :: proc(path: string, exts: ..string) -> bool {
	ext := filepath.ext(path)
	for e in exts {
		if strings.equal_fold(ext, e) {
			return true
		}
	}
	return false
}

is_image_file :: proc(path: string) -> bool {
	return has_ext(path, ".png", ".jpg", ".jpeg", ".bmp", ".tga")
}

fit_size :: proc(w, h, max_size: int) -> (int, int) {
	if max_size <= 0 || (w <= max_size && h <= max_size) {
		return w, h
	}
	scale := f64(max_size) / f64(max(w, h))
	nw := max(1, int(math.round(f64(w) * scale)))
	nh := max(1, int(math.round(f64(h) * scale)))
	return nw, nh
}

process_image :: proc(
	rel_path: string,
	data: []byte,
	settings: Texture_Settings,
	optimize: bool,
) -> (
	result: []byte,
	allocated: bool,
	report: Image_Report,
	ok: bool,
) {
	result = data
	if !is_image_file(rel_path) {
		return
	}

	w, h, comp: c.int
	if stbi.info_from_memory(raw_data(data), c.int(len(data)), &w, &h, &comp) == 0 {
		return
	}

	ok = true
	report = Image_Report {
		path         = rel_path,
		src_w        = int(w),
		src_h        = int(h),
		out_w        = int(w),
		out_h        = int(h),
		bytes_before = len(data),
		bytes_after  = len(data),
	}

	nw, nh := fit_size(int(w), int(h), settings.max_size)
	resize := nw != int(w) || nh != int(h)
	has_alpha := comp == 2 || comp == 4
	source_is_jpg := has_ext(rel_path, ".jpg", ".jpeg")
	want_jpg := optimize && !has_alpha && !source_is_jpg

	if !resize && !want_jpg {
		return
	}

	pixels := stbi.load_from_memory(raw_data(data), c.int(len(data)), &w, &h, &comp, 0)
	if pixels == nil {
		return
	}
	defer stbi.image_free(pixels)

	out_pixels := pixels
	resized_buf: []u8
	defer delete(resized_buf)

	if resize {
		resized_buf = make([]u8, nw * nh * int(comp))
		switch settings.filter {
		case .Nearest:
			resize_nearest(pixels, int(w), int(h), raw_data(resized_buf), nw, nh, int(comp))
		case .Smooth:
			layout: stbi.pixel_layout
			switch comp {
			case 1:
				layout = .CHANNEL_1
			case 2:
				layout = .RA
			case 3:
				layout = .RGB
			case:
				layout = .RGBA
			}
			if stbi.resize_uint8_srgb(
				   pixels,
				   i64(w),
				   i64(h),
				   0,
				   raw_data(resized_buf),
				   i64(nw),
				   i64(nh),
				   0,
				   layout,
			   ) ==
			   nil {
				common.print_warning("  [image] %s resize failed, keeping original", rel_path)
				return
			}
		}
		out_pixels = raw_data(resized_buf)
	}

	write_buf := Image_Write_Buffer {
		data = make([dynamic]byte),
	}

	encoded: c.int
	if source_is_jpg || want_jpg {
		quality: c.int = resize ? JPEG_QUALITY_RESIZED : JPEG_QUALITY
		encoded = stbi.write_jpg_to_func(
			write_to_buffer,
			&write_buf,
			c.int(nw),
			c.int(nh),
			comp,
			out_pixels,
			quality,
		)
	} else {
		encoded = stbi.write_png_to_func(
			write_to_buffer,
			&write_buf,
			c.int(nw),
			c.int(nh),
			comp,
			out_pixels,
			0,
		)
	}

	if encoded == 0 || len(write_buf.data) == 0 {
		delete(write_buf.data)
		common.print_warning("  [image] %s encode failed, keeping original", rel_path)
		return
	}

	if !resize && len(write_buf.data) >= len(data) {
		delete(write_buf.data)
		return
	}

	result = write_buf.data[:]
	allocated = true
	report.out_w = nw
	report.out_h = nh
	report.bytes_after = len(result)
	report.resized = resize
	report.reencoded = true

	return
}

@(private = "file")
resize_nearest :: proc(src: [^]u8, sw, sh: int, dst: [^]u8, dw, dh: int, comp: int) {
	for y in 0 ..< dh {
		sy := min(sh - 1, (y * sh + sh / 2) / dh)
		for x in 0 ..< dw {
			sx := min(sw - 1, (x * sw + sw / 2) / dw)
			s := (sy * sw + sx) * comp
			d := (y * dw + x) * comp
			for i in 0 ..< comp {
				dst[d + i] = src[s + i]
			}
		}
	}
}
