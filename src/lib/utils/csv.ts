/**
 * Converts an array of objects into a CSV string.
 *
 * @param rows    Array of flat objects (values must be primitives)
 * @param columns Optional column order; defaults to Object.keys of first row
 */
export function toCSV(
    rows: Record<string, unknown>[],
    columns?: string[]
): string {
    if (!rows.length) return '';

    const headers = columns ?? Object.keys(rows[0]);

    const escape = (val: unknown): string => {
        const str = val == null ? '' : String(val);
        // Wrap in quotes if the value contains comma, newline, or a quote
        if (str.includes(',') || str.includes('\n') || str.includes('"')) {
            return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
    };

    const header = headers.map(escape).join(',');
    const body = rows
        .map((row) => headers.map((h) => escape(row[h])).join(','))
        .join('\n');

    return `${header}\n${body}`;
}
