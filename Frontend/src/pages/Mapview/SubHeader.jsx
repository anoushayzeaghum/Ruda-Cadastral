import Select from "react-select";

export default function SubHeader({
  filters,
  parcelOptions = [],
  selectedParcelNumber = "",
  onParcelNumberChange = () => {},
  isMurabbaBasedKhasra = false,
  murabbaOptions = [],
  selectedMurabbaNumber = "",
  onMurabbaNumberChange = () => {},
  khasraOptions = [],
  parcelLookupMauzaKey = "",
  onParcelLookupMauzaChange = () => {},
}) {
  if (!filters) return null;

  const districts = Array.isArray(filters.districts) ? filters.districts : [];
  const tehsils = Array.isArray(filters.tehsils) ? filters.tehsils : [];
  const rawMauzas = Array.isArray(filters.mauzas) ? filters.mauzas : [];

  const selectedDistrict = toArray(filters.selectedDistrict);
  const selectedTehsil = toArray(filters.selectedTehsil);
  const selectedMauza = toArray(filters.selectedMauza);

  const tehsilLookup = buildSelectedTehsilLookup(tehsils, selectedTehsil);
  const mauzaOptions = rawMauzas
    .filter((mauza) => mauzaBelongsToSelectedTehsil(mauza, tehsilLookup))
    .map((m) => ({
      value: String(m?._selectionKey ?? m?.mauza_id ?? m?.id ?? m?.gid ?? ""),
      label: m?.mauza ?? m?.name ?? m?.moza ?? m?.mouza ?? "",
    }));

  const selectedMauzaOptions = mauzaOptions.filter((o) =>
    selectedMauza.includes(o.value),
  );

  const viewBy = filters.viewBy ?? "";
  const isMurabba = viewBy === "khasra" && isMurabbaBasedKhasra;
  const showParcel = selectedMauza.length > 0 && Boolean(viewBy);
  const needsLookupMauza = selectedMauza.length > 1;
  const waitingForMauza = needsLookupMauza && !parcelLookupMauzaKey;

  const parcelLabel =
    { khasra: "Khasra No", square: "Square No", acre: "Acre No" }[viewBy] ||
    "Parcel No";

  return (
    <div
      className="absolute top-2 sm:top-4 left-1/2 z-40 -translate-x-1/2"
      style={{ width: "max-content", maxWidth: "calc(100vw - 16px)" }}
    >
      <div className="flex flex-wrap justify-center gap-2 rounded-xl border border-white/40 bg-[#0f3d2e] p-2 shadow-xl">
        <FilterSelect
          label="District — ضلع"
          isMulti
          options={districts.map((d) => ({ value: String(d.id), label: d.name }))}
          value={selectedDistrict}
          onChange={filters.handleDistrictChange}
          isDisabled={filters.loading?.districts}
          isLoading={filters.loading?.districts}
        />

        <FilterSelect
          label="Tehsil — تحصیل"
          isMulti
          options={tehsils.map((t) => ({ value: String(t.id), label: t.name }))}
          value={selectedTehsil}
          onChange={filters.handleTehsilChange}
          isDisabled={!selectedDistrict.length || filters.loading?.tehsils}
          isLoading={filters.loading?.tehsils}
        />

        <FilterSelect
          label="Mauza — موضع"
          isMulti
          options={mauzaOptions}
          value={selectedMauza}
          onChange={filters.handleMauzaChange}
          isDisabled={!selectedTehsil.length || filters.loading?.mauzas}
          isLoading={filters.loading?.mauzas}
        />

        <FilterSelect
          label="View By — انتخاب کریں"
          options={[
            { value: "khasra", label: "Khasra" },
            { value: "square", label: "Square" },
            { value: "acre", label: "Acre" },
          ]}
          value={viewBy}
          onChange={(v) => filters.handleViewByChange({ target: { value: v } })}
          isDisabled={!selectedMauza.length}
        />

        {showParcel && needsLookupMauza && (
          <FilterSelect
            label="Search in Mauza"
            options={selectedMauzaOptions}
            value={parcelLookupMauzaKey}
            onChange={(v) => {
              onParcelLookupMauzaChange(v);
              onMurabbaNumberChange("");
              onParcelNumberChange("");
            }}
          />
        )}

        {showParcel && isMurabba && (
          <FilterSelect
            label="Murabba No"
            options={murabbaOptions}
            value={selectedMurabbaNumber}
            onChange={(v) => {
              onMurabbaNumberChange(v);
              onParcelNumberChange("");
            }}
            isDisabled={waitingForMauza}
          />
        )}

        {showParcel && (
          <FilterSelect
            label={parcelLabel}
            options={isMurabba ? khasraOptions : parcelOptions}
            value={selectedParcelNumber}
            onChange={onParcelNumberChange}
            isDisabled={waitingForMauza || (isMurabba && !selectedMurabbaNumber)}
          />
        )}
      </div>
    </div>
  );
}

// One searchable dropdown. For multi-select, onChange receives the single
// value that was ticked or unticked, as the existing handlers expect.
function FilterSelect({ label, options, value, onChange, isMulti = false, ...rest }) {
  const selected = isMulti
    ? options.filter((o) => value.includes(String(o.value)))
    : options.find((o) => String(o.value) === String(value)) || null;

  const summary = isMulti ? selected.map((o) => o.label).join(", ") : "";

  return (
    <div
      className="rounded-lg border border-gray-200 bg-white px-2 pt-1 shrink-0"
      style={{ width: "clamp(68px, 15vw, 120px)" }}
    >
      <p className="truncate text-[9px] leading-tight text-gray-500">{label}</p>
      <Select
        {...rest}
        aria-label={label}
        isMulti={isMulti}
        options={options}
        value={selected}
        placeholder={summary || "Select"}
        controlShouldRenderValue={!isMulti}
        closeMenuOnSelect={!isMulti}
        hideSelectedOptions={false}
        backspaceRemovesValue={false}
        isClearable={false}
        noOptionsMessage={() => "No matching options"}
        menuPortalTarget={document.body}
        menuPosition="fixed"
        styles={selectStyles}
        formatOptionLabel={(option, { context }) =>
          isMulti && context === "menu" ? (
            <span className="flex items-center gap-2">
              <input
                type="checkbox"
                readOnly
                checked={value.includes(String(option.value))}
              />
              {option.label}
            </span>
          ) : (
            option.label
          )
        }
        onChange={(next, meta) => {
          if (isMulti) {
            if (meta.option) onChange(String(meta.option.value));
          } else {
            onChange(String(next.value));
          }
        }}
      />
    </div>
  );
}

const oneLine = { whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" };

const selectStyles = {
  control: (base) => ({
    ...base,
    minHeight: 24,
    border: 0,
    boxShadow: "none",
    background: "transparent",
    cursor: "pointer",
    fontSize: 12,
  }),
  valueContainer: (base) => ({ ...base, padding: 0 }),
  input: (base) => ({ ...base, margin: 0, padding: 0 }),
  placeholder: (base) => ({ ...base, ...oneLine, color: "#1f2937", fontWeight: 600 }),
  singleValue: (base) => ({ ...base, fontWeight: 600 }),
  dropdownIndicator: (base) => ({ ...base, padding: 2 }),
  indicatorSeparator: () => ({ display: "none" }),
  menu: (base) => ({ ...base, width: 220, fontSize: 12 }),
  menuPortal: (base) => ({ ...base, zIndex: 9999 }),
  option: (base, state) => ({
    ...base,
    cursor: "pointer",
    color: "#374151",
    background: state.isFocused ? "#f0fdf4" : "white",
    fontWeight: state.isSelected ? 600 : 400,
  }),
};

function toArray(value) {
  if (Array.isArray(value)) return value;
  return value ? [String(value)] : [];
}

const normalizeFilterValue = (value) =>
  value === undefined || value === null
    ? ""
    : String(value).trim().toLowerCase();

function buildSelectedTehsilLookup(tehsils = [], selectedTehsil = []) {
  const lookup = new Set(selectedTehsil.map(normalizeFilterValue).filter(Boolean));

  tehsils.forEach((tehsil) => {
    const values = [tehsil?.id, tehsil?.gid, tehsil?.tehsil_id, tehsil?.tehsil, tehsil?.name]
      .map(normalizeFilterValue)
      .filter(Boolean);

    if (values.some((v) => lookup.has(v))) values.forEach((v) => lookup.add(v));
  });

  return lookup;
}

function mauzaBelongsToSelectedTehsil(mauza = {}, lookup) {
  if (!lookup?.size) return false;

  return [mauza?.tehsil_id, mauza?.tehsil, mauza?.tehsil_name, mauza?.tehsil_gid, mauza?.t_id]
    .some((value) => lookup.has(normalizeFilterValue(value)));
}
