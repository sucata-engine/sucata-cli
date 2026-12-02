echo Building Debug Sucata CLI for Windows...

echo Building debug sucata.exe...
odin build src/ -out:sucata.exe -debug -linker:msvc -extra-linker-flags:"msvcrt.lib vcruntime.lib ucrt.lib" -sanitize:address

echo Done!

