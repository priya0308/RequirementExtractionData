@echo off
echo final.pdf > input.txt
echo. >> input.txt
java -jar target/pdf-to-excel-extractor-1.0.0.jar < input.txt
del input.txt
pause
