// import express from "express";
import type { Lesson, Student, Role } from "../shared/types";
import { createServer } from "http";
import { Server, Socket } from "socket.io";

// const app = express();
const students = new Map<string, Student>; 
const admins = new Array<Socket>;
var actual_lesson: Lesson = {title:"", slides:[]};
var actual_slide_id = 0;

const httpServer = createServer();
const io = new Server(httpServer, {
    cors: {
        origin: "http://localhost:5173"
    }
});

io.on("connection", (socket) => {
    console.log(`User ${socket.id} connected!`);
    let role: Role;

    socket.on("join", (data) => {
        console.log("It's join event from", socket.id, data.name);
        if (data.name == 'admin') role = 'admin';
        else role = 'student';

        if (role == 'admin') {
            admins.push(socket);
            socket.emit('actual_lesson', {lesson: actual_lesson});
        } else {
            students.set(socket.id, {socket_id: socket.id, name: data.name});
            io.emit("students_list_updated", Array.from(students.values()));
            socket.emit('update_slide', {slide: actual_lesson.slides[actual_slide_id], slide_id: actual_slide_id})
        }
    });

    socket.on("disconnect", () => {
        console.log(`User ${socket.id} disconnected!`);
        students.delete(socket.id);
        io.emit("students_list_updated", Array.from(students.values()));
    });

    socket.on("update_lesson", (data) => {
        if (role != 'admin') return;
        
        let t = JSON.parse(data.lesson) as Lesson;
        actual_lesson = t;
        admins.forEach(s => s.emit('actual_lesson', {lesson: actual_lesson}));
    });

    socket.on("update_slide", (data) => {
        if (role != 'admin') return;
        io.emit("update_slide", data);
        actual_slide_id = data.slide_id;
        console.log(data);
    });

    socket.on("change_code", (data) => {
        console.log(data);
        admins.forEach(s => s.emit("change_code", {'student': students.get(socket.id)?.name, 'code': data}));
    });
});

httpServer.listen(8080, () => {
  console.log("Сервер слушает порт 8080");
});
