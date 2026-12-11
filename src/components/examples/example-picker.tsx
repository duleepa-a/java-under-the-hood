import { useEffect, useRef, useState } from "react";
import {
  EXAMPLE_PROGRAMS,
  type ExampleProgram,
} from "@/features/examples/application/example-programs";

export function ExamplePicker({
  current,
  isEdited,
  onLoad,
}: {
  current: ExampleProgram;
  isEdited: boolean;
  onLoad: (example: ExampleProgram) => void;
}) {
  const [choiceId, setChoiceId] = useState(current.id);
  const [confirming, setConfirming] = useState(false);
  const loadButton = useRef<HTMLButtonElement>(null);
  const cancelButton = useRef<HTMLButtonElement>(null);
  const choice =
    EXAMPLE_PROGRAMS.find((item) => item.id === choiceId) ?? current;

  useEffect(() => {
    if (confirming) cancelButton.current?.focus();
  }, [confirming]);

  function load() {
    onLoad(choice);
    setConfirming(false);
    loadButton.current?.focus();
  }

  return (
    <section className="example-picker" aria-label="Example programs">
      <div className="example-picker-controls">
        <label htmlFor="example-program">Explore an example</label>
        <select
          id="example-program"
          aria-describedby="example-description"
          value={choiceId}
          onChange={(event) => {
            setChoiceId(event.target.value);
            setConfirming(false);
          }}
        >
          {EXAMPLE_PROGRAMS.map((example) => (
            <option key={example.id} value={example.id}>
              {example.title} · {example.availability}
            </option>
          ))}
        </select>
        <button
          ref={loadButton}
          className="secondary-button"
          onClick={() => (isEdited ? setConfirming(true) : load())}
        >
          Load example
        </button>
      </div>
      <div id="example-description" className="example-description">
        <span
          className="example-availability"
          data-availability={choice.availability}
        >
          {choice.availability}
        </span>
        <p>{choice.description}</p>
        <p>
          <strong>Look for:</strong> {choice.lookFor}
        </p>
      </div>
      {confirming ? (
        <div
          className="example-confirmation"
          role="group"
          aria-label="Replace edited source"
        >
          <p>
            Your source has edits. Loading {choice.title} replaces them and
            clears the recording.
          </p>
          <button
            className="secondary-button"
            ref={cancelButton}
            onClick={() => {
              setConfirming(false);
              loadButton.current?.focus();
            }}
          >
            Keep editing
          </button>
          <button className="primary-button" onClick={load}>
            Replace source
          </button>
        </div>
      ) : (
        <p className="example-load-note">
          Loading replaces the source and clears the recording. Select Run when
          ready.
        </p>
      )}
    </section>
  );
}
