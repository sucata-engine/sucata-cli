package build

import "../common"
import "core:fmt"
import "core:slice"

Build_Report :: struct {
	images:          [dynamic]Image_Report,
	asset_count:     int,
	raw_bytes:       int,
	packed_bytes:    int,
	source_bytes:    int,
	stored_raw:      int,
	stored_lz4:      int,
	manifest_loaded: bool,
	web_warnings:    int,
}

destroy_build_report :: proc(report: ^Build_Report) {
	for image in report.images {
		delete(image.path)
	}
	delete(report.images)
	report^ = {}
}

@(private = "file")
human_bytes :: proc(n: int) -> string {
	v := f64(n)
	switch {
	case n >= 1024 * 1024:
		return fmt.tprintf("%.1f MB", v / (1024 * 1024))
	case n >= 1024:
		return fmt.tprintf("%.1f KB", v / 1024)
	}
	return fmt.tprintf("%d B", n)
}

@(private = "file")
vram :: proc(w, h: int) -> int {
	return w * h * 4
}

print_build_report :: proc(report: ^Build_Report) {
	common.print_info("")
	common.print_info("Build report")

	if len(report.images) > 0 {
		slice.sort_by(report.images[:], proc(a, b: Image_Report) -> bool {
			return vram(a.src_w, a.src_h) > vram(b.src_w, b.src_h)
		})

		common.print_info(
			"  %-40s %-21s %-21s %-21s",
			"texture",
			"size (px)",
			"file",
			"vram",
		)

		vram_before, vram_after := 0, 0
		for image in report.images {
			before := vram(image.src_w, image.src_h)
			after := vram(image.out_w, image.out_h)
			vram_before += before
			vram_after += after

			dims :=
				image.resized ? fmt.tprintf("%dx%d -> %dx%d", image.src_w, image.src_h, image.out_w, image.out_h) : fmt.tprintf("%dx%d", image.src_w, image.src_h)
			file :=
				image.reencoded ? fmt.tprintf("%s -> %s", human_bytes(image.bytes_before), human_bytes(image.bytes_after)) : human_bytes(image.bytes_before)
			mem :=
				image.resized ? fmt.tprintf("%s -> %s", human_bytes(before), human_bytes(after)) : human_bytes(before)

			common.print_info("  %-40s %-21s %-21s %-21s", image.path, dims, file, mem)
		}

		if vram_after < vram_before {
			common.print_success(
				"  Textures: %s -> %s of VRAM (%s saved)",
				human_bytes(vram_before),
				human_bytes(vram_after),
				human_bytes(vram_before - vram_after),
			)
		} else {
			common.print_info("  Textures: %s of VRAM", human_bytes(vram_before))
		}
	}

	common.print_info(
		"  Assets: %d files, %s from disk -> %s packed (%d lz4, %d stored)",
		report.asset_count,
		human_bytes(report.source_bytes),
		human_bytes(report.packed_bytes),
		report.stored_lz4,
		report.stored_raw,
	)

	if !report.manifest_loaded {
		common.print_info("  No manifest.lua found: using default asset settings")
	}
}
