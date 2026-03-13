@echo off
echo Building MBX Fitness Android App...
echo.
echo JAVA_HOME: %JAVA_HOME%
echo ANDROID_HOME: %ANDROID_HOME%
echo.
set "JAVA_HOME=C:\Program Files\Android\Android Studio\jbr"
set "ANDROID_HOME=C:\Users\turbs\AppData\Local\Android\Sdk"
set "GRADLE_USER_HOME=C:\Users\turbs\.gradle"
echo After setting:
echo JAVA_HOME: %JAVA_HOME%
echo ANDROID_HOME: %ANDROID_HOME%
cd /d "%~dp0android"
call gradlew.bat assembleDebug --stacktrace
