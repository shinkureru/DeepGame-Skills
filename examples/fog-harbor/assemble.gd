extends SceneTree
## Run in a fresh headless process. Arguments are absolute source and new output paths.
const SIDE := 192
const CELL := Vector2i(SIDE, SIDE)
const DIRECTIONS := ["S", "SW", "W", "NW", "N", "NE", "E", "SE"]
const POSES := ["rest", "lift"]

func fail(reason: String) -> void:
    printerr(reason)
    quit(1)

func _initialize() -> void:
    var args := OS.get_cmdline_user_args()
    if args.size() != 2 or not args[0].is_absolute_path() or not args[1].is_absolute_path():
        return fail("Supply absolute input and output paths")
    var output := args[1]
    if DirAccess.dir_exists_absolute(output) or FileAccess.file_exists(output):
        return fail("Choose a new output directory")
    var sheet := Image.create(SIDE * DIRECTIONS.size(), SIDE * POSES.size(), false, Image.FORMAT_RGBA8)
    var frames: Array[Dictionary] = []
    var originals: Array[PackedByteArray] = []
    var margin := SIDE
    for row in POSES.size():
        for column in DIRECTIONS.size():
            var name := "%s-%s" % [POSES[row], DIRECTIONS[column]]
            var frame := Image.load_from_file(args[0].path_join(name + ".png"))
            if frame == null or frame.get_size() != CELL or not frame.detect_alpha():
                return fail("Missing or invalid RGBA cell " + name)
            frame.convert(Image.FORMAT_RGBA8)
            var used := frame.get_used_rect()
            var pad := mini(mini(used.position.x, used.position.y), SIDE - maxi(used.end.x, used.end.y))
            if not used.has_area() or pad < 2:
                return fail("Empty or clipped frame " + name)
            margin = mini(margin, pad)
            var pixels := frame.get_data()
            if originals.has(pixels):
                return fail("Duplicate pose or direction " + name)
            originals.append(pixels)
            var pos := Vector2i(column, row) * SIDE
            sheet.blit_rect(frame, Rect2i(Vector2i.ZERO, CELL), pos)
            frames.append({"name":name, "rect":[pos.x,pos.y,SIDE,SIDE],
                "visibleLocal":[used.position.x,used.position.y,used.size.x,used.size.y]})
    if DirAccess.make_dir_recursive_absolute(output) != OK:
        return fail("Could not create output folder")
    var file := output.path_join("keeper.png")
    if sheet.save_png(file) != OK:
        return fail("Could not save PNG")
    var decoded := Image.load_from_file(file)
    if decoded == null or decoded.get_size() != sheet.get_size():
        return fail("Could not reload PNG")
    decoded.convert(Image.FORMAT_RGBA8)
    var texture := ImageTexture.create_from_image(decoded)
    var clips := SpriteFrames.new()
    clips.remove_animation("default")
    for direction in DIRECTIONS:
        clips.add_animation(direction)
        clips.set_animation_loop(direction, false)
    for i in frames.size():
        var box: Array = frames[i]["rect"]
        var rect := Rect2i(box[0],box[1],box[2],box[3])
        if decoded.get_region(rect).get_data() != originals[i]:
            return fail("Pixel mismatch " + str(i))
        var slice := AtlasTexture.new()
        slice.atlas = texture
        slice.region = rect
        clips.add_frame(DIRECTIONS[i % DIRECTIONS.size()], slice)
    for direction in DIRECTIONS:
        if clips.get_frame_count(direction) != 2 or clips.get_frame_texture(direction,1).get_size() != Vector2(CELL):
            return fail("SpriteFrames mismatch " + direction)
    # Project the world-space ground origin in lantern.py through the fixed orthographic camera.
    var foot_y := SIDE * (0.5 + 1.5 * 9.0 / sqrt(9.0 * 9.0 + 4.1 * 4.1) / 4.08)
    var data := {"image":"keeper.png","size":[sheet.get_width(),sheet.get_height()],
        "columns":DIRECTIONS,"rows":POSES,"origin":"top-left, +Y down, pixels",
        "groundPivotLocal":[SIDE * 0.5, snappedf(foot_y,0.001)],"minTransparentBorder":margin,
        "frames":frames}
    var meta := FileAccess.open(output.path_join("keeper.json"), FileAccess.WRITE)
    if meta == null:
        return fail("Could not write metadata")
    meta.store_string(JSON.stringify(data, "  ") + "\n")
    meta.close()
    var decoded_meta = JSON.parse_string(FileAccess.get_file_as_string(output.path_join("keeper.json")))
    if not decoded_meta is Dictionary or decoded_meta.keys().size() != data.size():
        return fail("Metadata is incomplete")
    for field in data:
        if not decoded_meta.has(field) or not matches(data[field], decoded_meta[field]):
            return fail("Metadata mismatch in " + field)
    print("PASS 16 unique cells, exact RGBA round-trip, 8 SpriteFrames pairs, margin ",margin," px, pivot ",data["groundPivotLocal"])
    quit()

# JSON decodes integer coordinates as floats. Check numeric values, including nested rectangles.
func matches(a: Variant, b: Variant) -> bool:
    if a is Dictionary:
        if not b is Dictionary or a.size() != b.size():
            return false
        for key in a:
            if not b.has(key) or not matches(a[key],b[key]):
                return false
        return true
    if a is Array:
        if not b is Array or a.size() != b.size():
            return false
        for i in a.size():
            if not matches(a[i], b[i]):
                return false
        return true
    if a is float:
        return b is float and absf(a - b) < 0.00001
    return a == b
