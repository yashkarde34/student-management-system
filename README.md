Student Management System

A Full Stack Student Management System developed using Java, Spring Boot, MySQL, HTML, CSS and JavaScript.

Project Overview

The Student Management System is a web-based application designed to manage student records efficiently. It provides a dashboard to view student statistics and perform student management operations.

Technologies Used

Frontend

- HTML5
- CSS3
- JavaScript
- Chart.js

Backend

- Java
- Spring Boot
- Spring Data JPA
- Maven

Database

- MySQL

Features

- Dashboard with student statistics
- Add new student records
- Update student information
- Delete student records
- View complete student details
- Search students
- Filter students by course
- Student status management (Active/Inactive)
- Pagination
- Export student records to CSV and Excel
- Dashboard analytics and charts
- Duplicate roll number validation

Project Structure

TODO-LIST-PROJECT/
│
├── index.html
├── style.css
├── script.js
├── README.md
├── .gitignore
│
└── studentmanagement/
    ├── src/
    │   └── main/
    │       ├── java/
    │       │   └── com/student/studentmanagement/
    │       └── resources/
    │           └── application.properties.example
    │
    └── pom.xml

Database Configuration

1. Install MySQL.
2. Create a database named "student_management".
3. Configure your database credentials in "application.properties".
4. Set the "DB_PASSWORD" environment variable to your MySQL password.

The actual "application.properties" file is excluded from this repository for security.

How to Run the Project

Step 1: Start the Backend

Open a terminal inside the "studentmanagement" folder and run:

.\mvnw.cmd spring-boot:run

Step 2: Start the Frontend

Open "index.html" in your web browser after the Spring Boot server starts.

Step 3: Access the API

http://localhost:8080/api/students

REST API Endpoints

Method| Endpoint| Description
GET| "/api/students"| Get all students
GET| "/api/students/{id}"| Get student by ID
POST| "/api/students"| Add a student
PUT| "/api/students/{id}"| Update a student
DELETE| "/api/students/{id}"| Delete a student

Developer

Yash Karde

GitHub: https://github.com/yashkarde34

---

This project was developed as a practical learning project to improve my skills in Java, Spring Boot, REST APIs, MySQL and frontend development.
