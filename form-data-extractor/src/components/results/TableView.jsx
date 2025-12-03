import React from 'react';
import { flattenFieldsUseOnlyLeafKeys, sortNameColumns } from '../utils/helpers';

const TableView = ({ document }) => {
    if (!document) return <p className="text-gray-500">No data</p>;

    let pages = Array.isArray(document.pages) ? document.pages : [];
    let docType = document.document_type || document.documentType || '';

    if (pages.length === 0 && document.fields) {
        pages = [{ page: 1, fields: document.fields, tables: document.tables || [] }];
    }
    if (pages.length === 0) return <p className="text-gray-500">No data in pages</p>;

    const keySet = new Set();
    const rowFlatFieldsArr = pages.map(page =>
        page.fields ? flattenFieldsUseOnlyLeafKeys(page.fields, {}, keySet) : {}
    );
    let allKeys = Array.from(keySet).sort();
    allKeys = sortNameColumns(allKeys);

    const getColWidthStyle = () => ({
        minWidth: 100,
        maxWidth: 220,
        width: 120,
        whiteSpace: 'pre-line',
        wordBreak: 'break-word'
    });

    return (
        <div className="overflow-x-auto pb-2">
            <h3 className="text-lg font-bold text-gray-700 mb-2 text-center">
                {docType ? docType.toUpperCase() : 'Document'}
            </h3>
            <table className="bg-white border border-gray-200" style={{ minWidth: 'fit-content', tableLayout: 'auto' }}>
                <thead className="bg-gray-50">
                    <tr>
                        <th
                            className="px-3 py-2 border text-left text-sm font-bold text-gray-700 sticky left-0 bg-gray-50 z-10"
                            style={{ minWidth: 60, width: 60, maxWidth: 90 }}
                        >
                            Page #
                        </th>
                        {allKeys.map(key => (
                            <th
                                key={key}
                                className="px-3 py-2 border text-left text-sm font-bold text-gray-700"
                                style={getColWidthStyle()}
                            >
                                {key}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rowFlatFieldsArr.map((row, idx) => (
                        <tr key={idx} className="border-t hover:bg-gray-50">
                            <td
                                className="px-3 py-2 border text-sm text-center sticky left-0 bg-white"
                                style={{ minWidth: 60, width: 60, maxWidth: 90 }}
                            >
                                {pages[idx]?.page || idx + 1}
                            </td>
                            {allKeys.map(key => (
                                <td
                                    key={key}
                                    className="px-3 py-2 border text-sm align-top"
                                    style={getColWidthStyle()}
                                >
                                    {row[key] != null && row[key] !== '' ? String(row[key]) : ''}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default TableView;
