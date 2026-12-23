# Odkrywca

Aplikacja z filmami dla dziecka na iPhone i iPad. Pokazuje tylko filmy z listy `catalog.json`.

## Instalacja na iPhonie i iPadzie
1. Otwórz adres aplikacji w Safari.
2. Stuknij Udostępnij, a potem „Do ekranu początkowego”.
3. Otwórz aplikację z ikony i stuknij kłódkę. Ustaw PIN, zanim dasz urządzenie dziecku.
4. Ustaw limit czasu, przerwę nocną i języki. Ustawienia są osobne na każdym urządzeniu.
5. W Ustawieniach iPhone'a, w „Czas przed ekranem”, ustaw limit lub blokadę dla aplikacji YouTube, jeśli dziecko ma do niej dostęp.

## Co warto wiedzieć
- Filmy odtwarza oficjalny odtwarzacz YouTube, więc przed filmem może pojawić się reklama.
- Historia, PIN i ustawienia zostają na urządzeniu. Aplikacja nigdzie ich nie wysyła.
- Zapomniany PIN: usuń aplikację z ekranu i zainstaluj ją ponownie. Znika wtedy także historia.

## Zmiana listy filmów
Filmy są w `tools/wybor.txt`, kanały w `tools/kanaly.json`, a długości w `tools/dlugosci.json`.
Polecenie `node tools/zbuduj.mjs` sprawdza każdy film na YouTube i tworzy nowy `catalog.json`.
