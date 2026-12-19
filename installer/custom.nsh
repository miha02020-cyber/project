; YALYNKA BROWSER - custom NSIS pages and shortcut choices.
; The installer uses the electron-builder NSIS framework and branded custom pages.

!include "nsDialogs.nsh"
!include "LogicLib.nsh"
!include "FileFunc.nsh"
!include "WinVer.nsh"

Var YalynkaDesktopCheck
Var YalynkaStartMenuCheck
Var YalynkaTaskbarCheck
Var YalynkaDesktopValue
Var YalynkaStartMenuValue
Var YalynkaTaskbarValue
Var YalynkaOptionsDialog
Var YalynkaOptionsLabel

; Show a dedicated YALYNKA options page after the install directory page.
Page custom YalynkaOptionsPage YalynkaOptionsLeave

Function YalynkaOptionsPage
  !insertmacro MUI_HEADER_TEXT "Налаштування встановлення" "Обери, де створити ярлики Ялинки."
  nsDialogs::Create 1018
  Pop $YalynkaOptionsDialog
  ${If} $YalynkaOptionsDialog == error
    Abort
  ${EndIf}

  ${NSD_CreateLabel} 0 0 100% 28u "Майже готово! Обери зручні місця для запуску YALYNKA BROWSER."
  Pop $YalynkaOptionsLabel

  ${NSD_CreateCheckbox} 0 42u 100% 18u "Створити ярлик на робочому столі"
  Pop $YalynkaDesktopCheck
  ${NSD_SetState} $YalynkaDesktopCheck ${BST_CHECKED}

  ${NSD_CreateCheckbox} 0 72u 100% 18u "Додати Ялинку до меню «Пуск»"
  Pop $YalynkaStartMenuCheck
  ${NSD_SetState} $YalynkaStartMenuCheck ${BST_CHECKED}

  ${NSD_CreateCheckbox} 0 102u 100% 18u "Створити ярлик для панелі завдань"
  Pop $YalynkaTaskbarCheck
  ${NSD_SetState} $YalynkaTaskbarCheck ${BST_UNCHECKED}

  ${NSD_CreateLabel} 0 142u 100% 38u "Примітка: Windows може вимагати окремого підтвердження для закріплення програми на панелі завдань. Інсталятор створить ярлик, якщо цей пункт вибрано."
  Pop $YalynkaOptionsLabel

  nsDialogs::Show
FunctionEnd

Function YalynkaOptionsLeave
  ${NSD_GetState} $YalynkaDesktopCheck $YalynkaDesktopValue
  ${NSD_GetState} $YalynkaStartMenuCheck $YalynkaStartMenuValue
  ${NSD_GetState} $YalynkaTaskbarCheck $YalynkaTaskbarValue
FunctionEnd

; electron-builder calls customInstall from its generated installer.
!macro customInstall
  ; Desktop shortcut
  ${If} $YalynkaDesktopValue == ${BST_CHECKED}
    CreateShortCut "$DESKTOP\YALYNKA BROWSER.lnk" "$INSTDIR\YALYNKA BROWSER.exe" "" "$INSTDIR\YALYNKA BROWSER.exe" 0
  ${EndIf}

  ; Start Menu shortcut
  ${If} $YalynkaStartMenuValue == ${BST_CHECKED}
    CreateDirectory "$SMPROGRAMS\YALYNKA BROWSER"
    CreateShortCut "$SMPROGRAMS\YALYNKA BROWSER\YALYNKA BROWSER.lnk" "$INSTDIR\YALYNKA BROWSER.exe" "" "$INSTDIR\YALYNKA BROWSER.exe" 0
    CreateShortCut "$SMPROGRAMS\YALYNKA BROWSER\Видалити YALYNKA BROWSER.lnk" "$INSTDIR\Uninstall YALYNKA BROWSER.exe"
  ${EndIf}

  ; Windows does not provide a stable, supported installer API for silently
  ; pinning an app to the taskbar. Create a clearly named shortcut instead.
  ${If} $YalynkaTaskbarValue == ${BST_CHECKED}
    CreateShortCut "$APPDATA\Microsoft\Internet Explorer\Quick Launch\User Pinned\TaskBar\YALYNKA BROWSER.lnk" "$INSTDIR\YALYNKA BROWSER.exe" "" "$INSTDIR\YALYNKA BROWSER.exe" 0
  ${EndIf}
!macroend

!macro customUnInstall
  Delete "$DESKTOP\YALYNKA BROWSER.lnk"
  Delete "$APPDATA\Microsoft\Internet Explorer\Quick Launch\User Pinned\TaskBar\YALYNKA BROWSER.lnk"
  RMDir /r "$SMPROGRAMS\YALYNKA BROWSER"
!macroend
