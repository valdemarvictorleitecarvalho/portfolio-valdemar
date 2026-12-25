type ChoicesProps<Value extends string> = {
  /** Name of the group, read by a screen reader. */
  legend: string;
  options: readonly { value: Value; name: string }[];
  value: Value;
  onChange: (value: Value) => void;
};

/** One of a few words, the chosen one underlined by the pen. Without JavaScript it is not shown. */
export function Choices<Value extends string>({
  legend,
  options,
  value,
  onChange,
}: Readonly<ChoicesProps<Value>>) {
  return (
    <fieldset className="choices">
      <legend className="sr-only">{legend}</legend>
      {options.map((option) => (
        <label key={option.value} className="choice">
          <input
            type="radio"
            name={legend}
            className="sr-only"
            checked={option.value === value}
            onChange={() => onChange(option.value)}
          />
          {option.name}
        </label>
      ))}
    </fieldset>
  );
}
