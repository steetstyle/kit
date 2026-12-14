/** Sample options for selects and comboboxes on both platforms. */
export const CITIES = ["Adana", "Ankara", "Çanakkale", "İstanbul", "İzmir", "Muğla", "Şanlıurfa", "Uşak"].map((c) => ({ value: c.toLocaleLowerCase("tr"), label: c }));
/** A short list for selects; it includes every default value the examples use. */
export const SELECT_CITIES = CITIES.filter((c) => ["ankara", "istanbul", "izmir", "muğla"].includes(c.value));

/** Children of the indeterminate checkbox example. */
export const TOPPINGS = ["Tarçın", "Fındık", "Çikolata"];
