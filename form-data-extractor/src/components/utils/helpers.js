/**
 * Helper utility functions
 */

// Helper to flatten nested JSON into key-value pairs using ONLY leaf keys
export function flattenFieldsUseOnlyLeafKeys(obj, acc = {}, keySet = new Set()) {
    function helper(value, parentKeys = []) {
        if (
            value &&
            typeof value === 'object' &&
            !Array.isArray(value) &&
            Object.keys(value).length > 0
        ) {
            Object.entries(value).forEach(([k, v]) => helper(v, [...parentKeys, k]));
        } else {
            const leafKey = parentKeys[parentKeys.length - 1];
            if (leafKey in acc) {
                if (typeof acc[leafKey] === 'string') {
                    acc[leafKey] = [acc[leafKey], value ?? ''].filter(x => x !== '').join(', ');
                } else if (Array.isArray(acc[leafKey])) {
                    acc[leafKey].push(value ?? '');
                }
            } else {
                acc[leafKey] = value ?? '';
                keySet.add(leafKey);
            }
        }
    }
    helper(obj, []);
    return acc;
}

// Reorder columns to ensure name fields come first
export function sortNameColumns(allKeys) {
    const nameOptions = [
        ['first name', 'firstname', 'first'],
        ['last name', 'lastname', 'last'],
        ['name']
    ];
    const mapKey = k => k.trim().replace(/_/g, ' ').toLowerCase();
    let firstMatched = null,
        lastMatched = null,
        nameMatched = null;

    for (const c of allKeys) {
        const norm = mapKey(c);
        if (!firstMatched && nameOptions[0].includes(norm)) firstMatched = c;
        if (!lastMatched && nameOptions[1].includes(norm)) lastMatched = c;
        if (!nameMatched && nameOptions[2].includes(norm)) nameMatched = c;
    }

    let fixedOrder = [];
    if (firstMatched) fixedOrder.push(firstMatched);
    if (lastMatched) fixedOrder.push(lastMatched);
    if (nameMatched) fixedOrder.push(nameMatched);

    const rest = allKeys.filter(
        k =>
            k !== firstMatched &&
            k !== lastMatched &&
            k !== nameMatched
    );
    return [...fixedOrder, ...rest];
}

export const isEmptyResult = (data) => {
    if (!data) return true;
    return Object.keys(data).length === 0;
};
