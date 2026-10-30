import type { Lesson, Slide } from "../../shared/types";

export function render(s: Slide) {
    return `<div class="slide">${s.content}</div>`;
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
