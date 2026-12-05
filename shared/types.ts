export type Role = 'admin' | 'student';

export interface Student {
    name: string;
    socket_id: string;
}

export interface Lesson {
    title: string;
    slides: Slide[];
}

export type SlideType = 'theory' | 'text-task' | 'blockly-task';

export interface Slide {
    content: string;
    type: SlideType;
}

type Status = 'ok' | 'failed';

export interface Solution {
    code: string;
    result: Status;
}
