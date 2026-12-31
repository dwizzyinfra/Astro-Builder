const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

export function formatDisplayDate(value: string): string {
	const iso = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
	if (!iso) return value;
	return `${Number(iso[3])} ${MONTHS[Number(iso[2]) - 1]} ${iso[1]}`;
}
