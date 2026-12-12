package com.student.studentmanagement;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class StudentService {

    private final StudentRepository studentRepository;

    public StudentService(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    public Student addStudent(Student student) {
        if (studentRepository.existsByRoll(student.getRoll())) {
            throw new RuntimeException("Roll number already exists!");
        }

        if (student.getStatus() == null || student.getStatus().isBlank()) {
            student.setStatus("Active");
        }

        return studentRepository.save(student);
    }

    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    public Student getStudentById(Long id) {
        return studentRepository.findById(id).orElse(null);
    }

    public Student updateStudent(Long id, Student student) {
        return studentRepository.findById(id).map(existingStudent -> {

            if (!existingStudent.getRoll().equals(student.getRoll())
                    && studentRepository.existsByRoll(student.getRoll())) {
                throw new RuntimeException("Roll number already exists!");
            }

            existingStudent.setName(student.getName());
            existingStudent.setRoll(student.getRoll());
            existingStudent.setEmail(student.getEmail());
            existingStudent.setCourse(student.getCourse());

            if (student.getStatus() != null &&
                    (student.getStatus().equals("Active") ||
                     student.getStatus().equals("Inactive"))) {
                existingStudent.setStatus(student.getStatus());
            }

            return studentRepository.save(existingStudent);

        }).orElse(null);
    }

    public boolean deleteStudent(Long id) {
        if (studentRepository.existsById(id)) {
            studentRepository.deleteById(id);
            return true;
        }
        return false;
    }
}