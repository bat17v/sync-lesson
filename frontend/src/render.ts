import type { Lesson, Slide } from "../../shared/types";

export function render(s: Slide) {
    let res: string = `<div class="slide-content">${s.content}</div>`;
    if (s.type == 'text-task')
        res += `<div class="slide-task"><textarea></textarea></div>`;
    return `<div class="slide">${res}</div>`;
}

export function render_all(l: Lesson) {
    return `
        <div class="lenta" style="display: flex; flex-wrap: wrap; gap: 10px;">
        ${l.slides.map(s => `
        <div class="preview-container">
            <div class="preview-emulator">
                ${render(s)}
            </div>
        </div>`).join('')}
        </div>
    `;
}
