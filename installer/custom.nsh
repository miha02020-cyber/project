
; ==========================================
; YALYNKA BROWSER - CUSTOM INSTALLER
; ==========================================

!include "MUI2.nsh"
!include "nsDialogs.nsh"
!include "LogicLib.nsh"

Var YalynkaDesktopCheck
Var YalynkaStartMenuCheck
Var YalynkaTaskbarCheck

Var YalynkaDesktopValue
Var YalynkaStartMenuValue
Var YalynkaTaskbarValue

Var YalynkaOptionsDialog
Var YalynkaOptionsLabel

; ------------------------------------------
; CUSTOM INSTALLER PAGE
; ------------------------------------------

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

  ${NSD_CreateCheckbox} 0 72u 100% 18u "Додати Ялинку до меню Пуск"
  Pop $YalynkaStartMenuCheck
  ${NSD_SetState} $YalynkaStartMenuCheck ${BST_CHECKED}

  ${NSD_CreateCheckbox} 0 102u 100% 18u "Створити ярлик для панелі завдань"
  Pop $YalynkaTaskbarCheck
  ${NSD_SetState} $YalynkaTaskbarCheck ${BST_UNCHECKED}

  ${NSD_CreateLabel} 0 142u 100% 38u "Примітка: Windows може вимагати окремого підтвердження для закріплення програми на панелі завдань."
  Pop $YalynkaOptionsLabel

  nsDialogs::Show

FunctionEnd

Function YalynkaOptionsLeave

  ${NSD_GetState} $YalynkaDesktopCheck $YalynkaDesktopValue
  ${NSD_GetState} $YalynkaStartMenuCheck $YalynkaStartMenuValue
  ${NSD_GetState} $YalynkaTaskbarCheck $YalynkaTaskbarValue

FunctionEnd

; ------------------------------------------
; INSTALLATION
; ------------------------------------------

!macro customInstall

  ; Desktop shortcut
  ${If} $YalynkaDesktopValue == ${BST_CHECKED}
    CreateShortCut "$DESKTOP\YALYNKA BROWSER.lnk" "$INSTDIR\YALYNKA BROWSER.exe"
  ${EndIf}

  ; Start Menu shortcut
  ${If} $YalynkaStartMenuValue == ${BST_CHECKED}
    CreateDirectory "$SMPROGRAMS\YALYNKA BROWSER"

    CreateShortCut "$SMPROGRAMS\YALYNKA BROWSER\YALYNKA BROWSER.lnk" "$INSTDIR\YALYNKA BROWSER.exe"

    CreateShortCut "$SMPROGRAMS\YALYNKA BROWSER\Видалити YALYNKA BROWSER.lnk" "$INSTDIR\Uninstall YALYNKA BROWSER.exe"
  ${EndIf}

  ; Taskbar shortcut
  ; Windows may require manual pin confirmation.
  ${If} $YalynkaTaskbarValue == ${BST_CHECKED}
    CreateShortCut "$APPDATA\Microsoft\Internet Explorer\Quick Launch\User Pinned\TaskBar\YALYNKA BROWSER.lnk" "$INSTDIR\YALYNKA BROWSER.exe"
  ${EndIf}

!macroend

; ------------------------------------------
; UNINSTALLATION
; ------------------------------------------

!macro customUnInstall

  Delete "$DESKTOP\YALYNKA BROWSER.lnk"

  Delete "$APPDATA\Microsoft\Internet Explorer\Quick Launch\User Pinned\TaskBar\YALYNKA BROWSER.lnk"

  RMDir /r "$SMPROGRAMS\YALYNKA BROWSER"

!macroend
