import type { LiveSourceAnalysis } from "@/features/source-analysis/application/use-source-analysis";

export function BeforeRunMap({
  analysis,
  tab,
}: {
  analysis: LiveSourceAnalysis;
  tab: "heap" | "stack" | "all";
}) {
  const { pending, result } = analysis;
  const classes = result?.classes ?? [];
  return (
    <section
      className="before-run-map"
      aria-label="Before Run"
      aria-busy={pending}
    >
      <header>
        <h3>Before Run</h3>
        <span className="live-label">LIVE SOURCE</span>
      </header>
      {pending || !classes.length ? (
        <p role="status">
          {pending
            ? "Reading declarations…"
            : result?.status === "empty"
              ? "Type a class to see its declarations here."
              : "Waiting for valid declarations. Check source diagnostics."}
        </p>
      ) : (
        <>
          <p>
            Initializers below are shown as written. Run to see values, objects,
            and active frames.
          </p>
          {result?.status === "partial" && (
            <p>
              Partial overview. See source diagnostics for omitted constructs.
            </p>
          )}
          {classes.map((declaration) => (
            <article
              key={
                declaration.location.line + ":" + declaration.location.column
              }
            >
              <h4>class {declaration.name}</h4>
              {(tab === "all"
                ? ["Class Data", "Heap", "Stack"]
                : [tab === "heap" ? "Heap" : "Stack"]
              ).map((area) => {
                const rows =
                  area === "Stack"
                    ? declaration.callables.map((callable) => ({
                        text: callable.signature,
                        line: callable.location.line,
                      }))
                    : declaration.fields
                        .filter(
                          (field) => field.isStatic === (area === "Class Data"),
                        )
                        .map((field) => ({
                          text:
                            field.type +
                            " " +
                            field.name +
                            (field.initializer.kind === "none"
                              ? ""
                              : " = " + field.initializer.source),
                          line: field.location.line,
                        }));
                return (
                  <div className="declaration-area" data-area={area} key={area}>
                    <h5>
                      {area}{" "}
                      <small>
                        {area === "Class Data"
                          ? "Shared static fields"
                          : area === "Heap"
                            ? "Fields per future instance"
                            : "Frame on invocation"}
                      </small>
                    </h5>
                    {rows.length ? (
                      <ul>
                        {rows.map((row, index) => (
                          <li key={index}>
                            <code>{row.text}</code>
                            <span>Line {row.line}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p>
                        {area === "Stack"
                          ? "No explicit methods or constructors."
                          : "No fields declared here."}
                      </p>
                    )}
                  </div>
                );
              })}
            </article>
          ))}
        </>
      )}
    </section>
  );
}
