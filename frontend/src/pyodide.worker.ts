/// <reference lib="webworker" />
import { loadPyodide, type PyodideInterface } from "pyodide";

let pyodideReadyPromise: Promise<PyodideInterface> | null = null;

async function initPyodide(): Promise<PyodideInterface> {
  if (!pyodideReadyPromise) {
    pyodideReadyPromise = loadPyodide();
  }
  return pyodideReadyPromise;
}

initPyodide();

self.onmessage = async (event: MessageEvent<{ id: number; code: string; input: string }>) => {
  const { id, code, input } = event.data;

  try {
    const pyodide = await initPyodide();
    const encoder = new TextEncoder();
    const decoder = new TextDecoder();

    const inputBytes = encoder.encode(input);
    let readOffset = 0;

    pyodide.setStdin({
      isatty: false,
      read(buffer: Uint8Array): number {
        if (readOffset >= inputBytes.length) {
          return 0;
        }
        const bytesToCopy = Math.min(buffer.length, inputBytes.length - readOffset);
        buffer.set(inputBytes.subarray(readOffset, readOffset + bytesToCopy));
        readOffset += bytesToCopy;
        return bytesToCopy;
      },
    });

    const outputChunks: Uint8Array[] = [];
    pyodide.setStdout({
      isatty: false,
      write(buffer: Uint8Array): number {
        outputChunks.push(buffer.slice());
        return buffer.length;
      },
    });

    await pyodide.runPythonAsync(code);

    const totalLength = outputChunks.reduce((acc, chunk) => acc + chunk.length, 0);
    const resultBytes = new Uint8Array(totalLength);
    let writeOffset = 0;
    for (const chunk of outputChunks) {
      resultBytes.set(chunk, writeOffset);
      writeOffset += chunk.length;
    }

    self.postMessage({
      id,
      output: decoder.decode(resultBytes),
    });
  } catch (error) {
    self.postMessage({
      id,
      error: error instanceof Error ? error.message : String(error),
    });
  }
};
