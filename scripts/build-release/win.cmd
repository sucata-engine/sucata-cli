echo Building Sucata CLI for Windows...

echo Building sucata.exe...
odin build src/ -out:sucata.exe -o:speed -linker:msvc -extra-linker-flags:"msvcrt.lib vcruntime.lib ucrt.lib"
if errorlevel 1 exit /b 1

echo Done!

