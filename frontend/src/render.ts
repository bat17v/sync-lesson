import type { Lesson } from "../../shared/types";

export function render_lenta(l: Lesson) {
    return `
        <div class="lenta" style="display: flex; flex-wrap: wrap; gap: 10px;">
        ${l.slides.map(s => `
        <div class="preview-container">
            <div class="preview-emulator">
                <div class="slide-content">
                    ${s.content}
                </div>
            </div>
            <div class="preview-icon">
                ${
                s.type == "text-task" ? "&#128220;" :
                s.type == "blockly-task" ? "&#128208;" :
                "&#128221;"
                }
            </div>
        </div>`).join('')}
        </div>
    `;
}
