Unicode true
!include "MUI2.nsh"
!define APP "IT-Auditregistratie"
!define VER "7.1.0"
!define EXE "IT-Auditregistratie.exe"
!define UNKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\nl.forward.itauditregistratie"
Name "${APP} ${VER}"
OutFile "../dist/IT-Auditregistratie-Setup-${VER}.exe"
InstallDir "$LOCALAPPDATA\Programs\${APP}"
InstallDirRegKey HKCU "Software\${APP}" "InstallDir"
RequestExecutionLevel user
SetCompressor /SOLID lzma
!define MUI_ICON "../dist/.icon-ico/icon.ico"
!define MUI_UNICON "../dist/.icon-ico/icon.ico"
!define MUI_ABORTWARNING
!define MUI_FINISHPAGE_RUN "$INSTDIR\${EXE}"
!define MUI_FINISHPAGE_RUN_TEXT "${APP} nu starten"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Dutch"
VIProductVersion "7.1.0.0"
VIAddVersionKey /LANG=${LANG_DUTCH} "ProductName" "${APP}"
VIAddVersionKey /LANG=${LANG_DUTCH} "FileVersion" "${VER}"
VIAddVersionKey /LANG=${LANG_DUTCH} "FileDescription" "${APP} installatie"
VIAddVersionKey /LANG=${LANG_DUTCH} "CompanyName" "Forward BV"
VIAddVersionKey /LANG=${LANG_DUTCH} "LegalCopyright" "Forward BV"

Function .onInit
  ; draait de app nog? vraag om hem te sluiten
  FindWindow $0 "" "${APP}"
  StrCmp $0 0 +3
    MessageBox MB_OK|MB_ICONEXCLAMATION "Sluit ${APP} eerst en klik daarna op OK."
    Abort
FunctionEnd

Section "Install"
  SetOutPath "$INSTDIR"
  RMDir /r "$INSTDIR\resources"
  File /r "../dist/win-unpacked/*.*"
  WriteUninstaller "$INSTDIR\Verwijderen.exe"
  WriteRegStr HKCU "Software\${APP}" "InstallDir" "$INSTDIR"
  WriteRegStr HKCU "${UNKEY}" "DisplayName" "${APP}"
  WriteRegStr HKCU "${UNKEY}" "DisplayVersion" "${VER}"
  WriteRegStr HKCU "${UNKEY}" "Publisher" "Forward BV"
  WriteRegStr HKCU "${UNKEY}" "DisplayIcon" "$INSTDIR\${EXE}"
  WriteRegStr HKCU "${UNKEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNKEY}" "UninstallString" '"$INSTDIR\Verwijderen.exe"'
  WriteRegDWORD HKCU "${UNKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNKEY}" "NoRepair" 1
  CreateDirectory "$SMPROGRAMS\${APP}"
  CreateShortcut "$SMPROGRAMS\${APP}\${APP}.lnk" "$INSTDIR\${EXE}"
  CreateShortcut "$SMPROGRAMS\${APP}\${APP} verwijderen.lnk" "$INSTDIR\Verwijderen.exe"
  CreateShortcut "$DESKTOP\${APP}.lnk" "$INSTDIR\${EXE}"
SectionEnd

Section "Uninstall"
  RMDir /r "$INSTDIR"
  Delete "$DESKTOP\${APP}.lnk"
  RMDir /r "$SMPROGRAMS\${APP}"
  DeleteRegKey HKCU "${UNKEY}"
  DeleteRegKey HKCU "Software\${APP}"
  ; de gegevens in %APPDATA%\${APP} blijven bewust staan
SectionEnd
