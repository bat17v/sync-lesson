import { io } from "socket.io-client";

import type { Lesson, Student } from "../../shared/types";

import './style.css';
import './custom-tags';
import {  render_all } from "./render";

import { basicSetup } from "codemirror";
import { keymap, EditorView } from "@codemirror/view";
import { indentWithTab } from "@codemirror/commands";
import { python } from "@codemirror/lang-python"
import { indentUnit } from "@codemirror/language";

import * as Blockly from 'blockly';
// import * as Ru from 'blockly/msg/ru';
import { pythonGenerator } from 'blockly/python';

const socket = io("http://localhost:8080");
var lesson: Lesson;
var slide_id = 0;

const SCREEN_TYPES = ["screen-login", "screen-student", "screen-teacher"] as const;
type ScreenId = typeof SCREEN_TYPES[number];


const status_bar = document.getElementById('status-bar') as HTMLElement;

const join_btn = document.getElementById('join-btn') as HTMLButtonElement;
const name_input = document.getElementById('name-input') as HTMLInputElement;

// const actual_slide = document.getElementById('actual-slide') as HTMLElement;
const slide_content = document.getElementById('slide-content') as HTMLElement;
const slide_task = document.getElementById('slide-task') as HTMLElement;
const my_code = document.getElementById('my-code') as HTMLTextAreaElement;

const lesson_editor = document.getElementById('lesson-editor') as HTMLInputElement;
// const lesson_submit = document.getElementById('lesson-submit') as HTMLInputElement;
const lenta = document.getElementById('lenta') as HTMLElement;
const students_code = document.getElementById('students-code') as HTMLTableSectionElement;
const students_code_data = new Map<string, string>;

function changeScreen(scr: ScreenId) {
    SCREEN_TYPES.forEach(scr_typ_id => {
        if (scr_typ_id == scr) {
            document.getElementById(scr_typ_id)?.classList.remove('hidden');
        } else {
            document.getElementById(scr_typ_id)?.classList.add('hidden');
        }
    });
}

function authBy(name: string) {
    if (name == "admin") changeScreen('screen-teacher');
    else changeScreen('screen-student');
    socket.emit("join", {name: name});
}

changeScreen("screen-login");
if (localStorage.my_name != null) authBy(localStorage.my_name);

socket.on('connect', () => {
    status_bar.classList.add('hidden');
});

socket.on('disconnect', () => {
    status_bar.classList.remove('hidden');
});

join_btn.onclick = function () {
    if (name_input.value == "") return;
    localStorage.my_name = name_input.value;
    authBy(name_input.value);
};

my_code.onchange = function () {
    console.log(my_code.value);
    socket.emit('change_code', my_code.value);
}

socket.on("students_list_updated", (data: Student[]) => {
    document.getElementById('others').replaceChildren(...data.map(e => Object.assign(document.createElement("li"), {innerText: e.name})));
});

var editor_theme = EditorView.theme({
    '&': {
        height: "300px",
        width: "100%",
        resize: "vertical",
        overflow: "hidden",
        border: "1px solid black",
        borderRadius: "5px"
    },
    "&.cm-focused": {
        outline: "none"
    },
    ".cm-scroller": {
        overflow: "auto",
        height: "100%"
    }
});

const toolbox: Blockly.utils.toolbox.ToolboxDefinition = {
  kind: 'flyoutToolbox',
  contents: [
    { kind: 'block', type: 'controls_if' },
    { kind: 'block', type: 'logic_compare' },
    { kind: 'block', type: 'controls_repeat_ext' },
    { kind: 'block', type: 'math_number' },
    { kind: 'block', type: 'math_arithmetic' },
    { kind: 'block', type: 'text' },
    { kind: 'block', type: 'text_print' },
  ],
};

socket.on("update_slide", (data) => {
    console.log(data);
    slide_content.innerHTML = data.slide.content;
    slide_id = data.slide_id;

    if (data.slide.type == "text-task") {
        slide_task.innerHTML = '';
        var onUpdate = EditorView.updateListener.of((u) => {
            if (u.docChanged) {
                socket.emit('change_code', u.state.doc.toString());
            }
        });
        var view = new EditorView({
            doc: "print('hello!')",
            parent: slide_task,
            extensions: [
                basicSetup,
                editor_theme,
                indentUnit.of(' '.repeat(4)),
                keymap.of([indentWithTab]),
                python(),
                onUpdate
            ]
        });
        console.log(view);
    } else if (data.slide.type == "blockly-task") {
        slide_task.innerHTML = '<div id="blocklyDiv" style="height: 500px; width: 100%;"></div>';
        var workspace = Blockly.inject("blocklyDiv", {toolbox, trashcan: true});
        workspace.addChangeListener((event: Blockly.Events.Abstract) => {
            if (event.isUiEvent) return;
            if (event.type == Blockly.Events.BLOCK_DRAG && (event as Blockly.Events.BlockDrag).isStart) return;
            
            var code = pythonGenerator.workspaceToCode(workspace);
            socket.emit('change_code', code);
        });
    }
})

lesson_editor.onchange = async function () {
    if (!lesson_editor.files[0]) {
        alert("Upload the lesson!");
    }
    socket.emit('update_lesson', {lesson: await lesson_editor.files[0].text()});
};

socket.on('actual_lesson', (data) => {
    lenta.innerHTML = render_all(data.lesson);
    lesson = data.lesson;
});

document.getElementById('slide-upd-btn').onclick = function () {
    let i = +(document.getElementById('slide-upd') as HTMLInputElement).value - 1;
    socket.emit('update_slide', {slide: lesson.slides[i], slide_id: i});
    console.log(lesson);
}

socket.on('change_code', (data) => {
    console.log(data, students_code_data);
    students_code_data.set(data['student'], data['code']);
    students_code.innerHTML = Array.from(students_code_data.keys())
        .map(k => `<tr><td>${k}</td><td><pre>${students_code_data.get(k)}</pre></td></tr>`)
        .join('');
});
