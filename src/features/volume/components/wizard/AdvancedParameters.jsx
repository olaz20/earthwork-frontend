import { Field, controlClass } from '@/components/forms'
import { Icon } from '@/components/ui'
import { cn } from '@/lib/cn'
import {
  CUT_SCOPE_OPTIONS,
  EXTRAPOLATION_OPTIONS,
  INTERPOLATION_OPTIONS,
} from '../../constants'
import { PARAM_DEFAULTS } from '../../schemas/computationSchema'

function NumberInput({ id, label, value, onChange, error, suffix, placeholder, hint }) {
  return (
    <Field label={label} htmlFor={id} error={error} hint={hint}>
      <div className="relative">
        <input
          id={id}
          type="text"
          inputMode="decimal"
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          className={controlClass(
            Boolean(error),
            cn('h-8 bg-surface-container-lowest px-space-sm font-mono text-label-mono-md', suffix && 'pr-8'),
          )}
        />
        {suffix && (
          <span className="pointer-events-none absolute top-1/2 right-space-sm -translate-y-1/2 font-mono text-label-mono-sm text-on-surface-variant">
            {suffix}
          </span>
        )}
      </div>
    </Field>
  )
}

function SelectInput({ id, label, value, onChange, options, hint }) {
  return (
    <Field label={label} htmlFor={id} hint={hint}>
      <div className="relative flex items-center">
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={controlClass(false, 'h-8 appearance-none bg-surface-container-lowest pr-7 pl-space-sm text-body-sm')}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <Icon
          name="expand_more"
          size={16}
          className="pointer-events-none absolute right-space-xs text-on-surface-variant"
        />
      </div>
    </Field>
  )
}

export default function AdvancedParameters({ open, onToggle, method, values, onChange, errors, unit, onReset }) {
  const err = (key) => errors[`parameters.${key}`]
  const set = (key) => (value) => onChange(key, value)
  const isGrid = method === 'grid'

  return (
    <details
      open={open}
      onToggle={(event) => onToggle(event.currentTarget.open)}
      className="group overflow-hidden rounded-sm bg-surface-container-low"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between p-space-sm text-body-md font-semibold text-on-surface select-none">
        <span className="flex items-center gap-space-xs">
          <Icon name="tune" size={18} className="text-secondary" />
          Advanced parameters
        </span>
        <Icon
          name="expand_more"
          size={18}
          className="text-outline transition-transform group-open:rotate-180"
        />
      </summary>

      <div className="flex flex-col gap-space-sm p-space-sm pt-0">
        <p className="text-body-sm text-on-surface-variant">
          Leave a field empty to let the backend choose. Lengths are in {unit}.
        </p>

        <div className="grid grid-cols-2 gap-x-space-sm gap-y-space-sm">
          {isGrid && (
            <NumberInput
              id="param-cell-size"
              label="Cell size"
              value={values.cell_size}
              onChange={set('cell_size')}
              error={err('cell_size')}
              suffix={unit}
              placeholder="Auto"
            />
          )}
          {isGrid && (
            <NumberInput
              id="param-max-cells"
              label="Max cells"
              value={values.max_cells}
              onChange={set('max_cells')}
              error={err('max_cells')}
            />
          )}
          <SelectInput
            id="param-interpolation"
            label="Interpolation"
            value={values.interpolation}
            onChange={set('interpolation')}
            options={INTERPOLATION_OPTIONS}
          />
          <SelectInput
            id="param-extrapolation"
            label="Extrapolation"
            value={values.extrapolation}
            onChange={set('extrapolation')}
            options={EXTRAPOLATION_OPTIONS}
          />
          <NumberInput
            id="param-idw-power"
            label="IDW power"
            value={values.idw_power}
            onChange={set('idw_power')}
            error={err('idw_power')}
            hint="Above 0, up to 10."
          />
          <NumberInput
            id="param-idw-neighbors"
            label="IDW neighbours"
            value={values.idw_neighbors}
            onChange={set('idw_neighbors')}
            error={err('idw_neighbors')}
            hint="1 to 64."
          />
          <NumberInput
            id="param-boundary-spacing"
            label="Boundary spacing"
            value={values.boundary_spacing}
            onChange={set('boundary_spacing')}
            error={err('boundary_spacing')}
            suffix={unit}
            placeholder="Auto"
          />
          <NumberInput
            id="param-max-extrapolation"
            label="Max extrapolation"
            value={values.max_extrapolation_distance}
            onChange={set('max_extrapolation_distance')}
            error={err('max_extrapolation_distance')}
            suffix={unit}
            placeholder="No limit"
            hint="Fails if the boundary is further than this from a survey point."
          />
          <NumberInput
            id="param-dz-tolerance"
            label="dz tolerance"
            value={values.dz_tolerance}
            onChange={set('dz_tolerance')}
            error={err('dz_tolerance')}
            suffix={unit}
            hint="Changes at or below this count as noise."
          />
          <SelectInput
            id="param-cut-scope"
            label="Cut scope"
            value={values.cut_scope}
            onChange={set('cut_scope')}
            options={CUT_SCOPE_OPTIONS}
            hint="Only matters when a fill boundary is used."
          />
        </div>

        {err('extrapolation') && (
          <p role="alert" className="text-body-sm text-error">
            {err('extrapolation')}
          </p>
        )}

        <div>
          <button
            type="button"
            onClick={() => onReset(PARAM_DEFAULTS)}
            className="text-label-ui font-semibold text-secondary hover:underline"
          >
            Reset to defaults
          </button>
        </div>
      </div>
    </details>
  )
}