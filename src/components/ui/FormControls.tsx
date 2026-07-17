import {
  useId,
  type ChangeEventHandler,
  type InputHTMLAttributes,
  type SelectHTMLAttributes,
} from 'react'
import { Search } from 'lucide-react'

interface SearchInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string
  hideLabel?: boolean
  hint?: string
  error?: string
  onValueChange?: (value: string) => void
}

export function SearchInput({
  label,
  hideLabel = false,
  hint,
  error,
  className = '',
  onValueChange,
  onChange,
  ...props
}: SearchInputProps) {
  const generatedId = useId()
  const fieldId = props.id ?? generatedId
  const messageId = `${fieldId}-message`
  const handleChange: ChangeEventHandler<HTMLInputElement> = (event) => {
    onChange?.(event)
    onValueChange?.(event.target.value)
  }

  return (
    <label className={`ui-field ${className}`.trim()} htmlFor={fieldId}>
      <span className={hideLabel ? 'sr-only' : 'ui-field__label'}>{label}</span>
      <span className="ui-input-wrap">
        <Search className="ui-input-icon" size={17} aria-hidden="true" />
        <input
          className={`ui-input ui-input--search ${error ? 'ui-control--error' : ''}`}
          id={fieldId}
          type="search"
          onChange={handleChange}
          aria-invalid={error ? true : undefined}
          aria-describedby={hint || error ? messageId : undefined}
          {...props}
        />
      </span>
      {(error || hint) && (
        <span
          className={`ui-field__message ${error ? 'ui-field__message--error' : ''}`}
          id={messageId}
        >
          {error ?? hint}
        </span>
      )}
    </label>
  )
}

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  hint?: string
  error?: string
  options: Array<{ label: string; value: string }>
}

export function SelectField({
  label,
  hint,
  error,
  options,
  id,
  className = '',
  ...props
}: SelectFieldProps) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  const messageId = `${fieldId}-message`

  return (
    <label className={`ui-field ${className}`.trim()} htmlFor={fieldId}>
      <span className="ui-field__label">{label}</span>
      <select
        className={`ui-select ${error ? 'ui-control--error' : ''}`}
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={hint || error ? messageId : undefined}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {(error || hint) && (
        <span
          className={`ui-field__message ${error ? 'ui-field__message--error' : ''}`}
          id={messageId}
        >
          {error ?? hint}
        </span>
      )}
    </label>
  )
}
