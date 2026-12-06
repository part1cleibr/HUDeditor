@echo off
rem Copies the real Minecraft font out of the 1.21.4 jar into font.js for the editor
set J=C:\Users\georg\AppData\Roaming\ModrinthApp\meta\versions\1.21.4\1.21.4.jar
set O=C:\AI\_ref\font
if not exist %O% mkdir %O%
tar -xf %J% -C %O% assets/minecraft/textures/font/ascii.png assets/minecraft/font/include/default.json
certutil -f -encode %O%\assets\minecraft\textures\font\ascii.png %O%\ascii.b64 >nul
set F=C:\AI\bbhud-maker\font.js
> %F% echo const FONT_JSON =
type %O%\assets\minecraft\font\include\default.json >> %F%
>> %F% echo ;
>> %F% echo const FONT_B64 = `
type %O%\ascii.b64 >> %F%
>> %F% echo `;
echo done
