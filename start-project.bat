@echo off

echo Starting Student Management System...

cd /d D:\TODO-LIST-PROJECT\studentmanagement

start "Spring Boot Server" cmd /k ".\mvnw.cmd spring-boot:run"

timeout /t 15

start "" "D:\TODO-LIST-PROJECT\index.html"

echo Project startup commands completed.