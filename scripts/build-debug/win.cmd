echo Building Debug Sucata CLI for Windows...

echo Building debug sucata.exe...
odin build src/ -out:sucata.exe -debug -linker:msvc -sanitize:address

echo Done!

