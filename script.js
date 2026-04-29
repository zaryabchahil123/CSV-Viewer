document.addEventListener('DOMContentLoaded', () => {
    const selectFileBtn = document.getElementById('selectFileBtn');
    const fileNameDisplay = document.getElementById('fileName');
    const updateStatus = document.getElementById('updateStatus');
    const dataTable = document.getElementById('dataTable');
    const tableHead = document.getElementById('tableHead');
    const tableBody = document.getElementById('tableBody');
    const emptyState = document.getElementById('empty-state');
    const loadingState = document.getElementById('loading');
    const viewControls = document.getElementById('viewControls');
    const rowLimitInput = document.getElementById('rowLimit');
    
    let fileHandle;
    let pollInterval;
    let lastModified = 0;
    
    let currentData = [];
    let currentFields = [];

    rowLimitInput.addEventListener('change', () => {
        if (currentData.length > 0) {
            renderTable(currentData, currentFields);
        }
    });

    selectFileBtn.addEventListener('click', async () => {
        try {
            [fileHandle] = await window.showOpenFilePicker({
                types: [
                    {
                        description: 'CSV Files',
                        accept: {
                            'text/csv': ['.csv'],
                        },
                    },
                ],
                excludeAcceptAllOption: true,
                multiple: false
            });

            const file = await fileHandle.getFile();
            fileNameDisplay.textContent = file.name;
            
            // Initial load
            await parseAndRenderFile(file);
            
            // Start real-time polling (every 2 seconds)
            if (pollInterval) clearInterval(pollInterval);
            updateStatus.classList.remove('hidden');
            
            pollInterval = setInterval(async () => {
                try {
                    const currentFile = await fileHandle.getFile();
                    if (currentFile.lastModified > lastModified) {
                        updateStatus.style.color = 'var(--accent-color)';
                        updateStatus.textContent = 'Updating...';
                        await parseAndRenderFile(currentFile);
                        setTimeout(() => {
                            updateStatus.style.color = 'var(--text-secondary)';
                            updateStatus.textContent = 'Live tracking...';
                        }, 1000);
                    }
                } catch (err) {
                    console.error("Error polling file:", err);
                }
            }, 2000);

        } catch (err) {
            // User cancelled or browser doesn't support
            console.log(err);
            if (err.name !== 'AbortError') {
                alert("Your browser might not support real-time file tracking. Please use Chrome/Edge.");
            }
        }
    });

    function parseAndRenderFile(file) {
        return new Promise((resolve) => {
            lastModified = file.lastModified;
            
            emptyState.classList.add('hidden');
            if (tableBody.children.length === 0) {
                dataTable.classList.add('hidden');
                loadingState.classList.remove('hidden');
            }

            Papa.parse(file, {
                header: true,
                skipEmptyLines: true,
                complete: function(results) {
                    loadingState.classList.add('hidden');
                    
                    if (results.data && results.data.length > 0) {
                        currentData = results.data;
                        currentFields = results.meta.fields;
                        renderTable(currentData, currentFields);
                        dataTable.classList.remove('hidden');
                        viewControls.classList.remove('hidden');
                    } else {
                        emptyState.classList.remove('hidden');
                        emptyState.innerHTML = '<p>No data found in this CSV.</p>';
                    }
                    resolve();
                },
                error: function(err) {
                    loadingState.classList.add('hidden');
                    emptyState.classList.remove('hidden');
                    emptyState.innerHTML = `<p style="color: #ef4444;">Error parsing CSV: ${err.message}</p>`;
                    resolve();
                }
            });
        });
    }

    function renderTable(data, fields) {
        // Clear previous data
        tableHead.innerHTML = '';
        tableBody.innerHTML = '';

        // --- Render Headers ---
        const headerRow = document.createElement('tr');
        fields.forEach(field => {
            const th = document.createElement('th');
            // Clean up header names for display
            th.textContent = field.replace(/_/g, ' '); 
            headerRow.appendChild(th);
        });
        tableHead.appendChild(headerRow);

        // --- Render Rows ---
        const limitStr = rowLimitInput.value;
        const limit = limitStr ? parseInt(limitStr, 10) : data.length;
        const displayData = data.slice(0, limit);

        displayData.forEach(rowData => {
            const tr = document.createElement('tr');
            
            fields.forEach(field => {
                const td = document.createElement('td');
                const cellValue = rowData[field];
                
                // Determine how to format based on field name or value content
                if (!cellValue || cellValue.trim() === '') {
                    td.innerHTML = '<span class="empty-cell">-</span>';
                } 
                else if (isImageField(field)) {
                    // Check if multiple URLs are provided (e.g. comma separated)
                    const urls = cellValue.split(',').map(url => url.trim());
                    const firstUrl = urls[0];
                    
                    if (isValidUrl(firstUrl)) {
                        td.className = 'thumb-cell';
                        td.innerHTML = `<a href="${firstUrl}" target="_blank">
                            <img src="${firstUrl}" class="product-thumb" alt="${rowData['model'] || 'Product Thumbnail'}" onerror="this.src='data:image/svg+xml;utf8,<svg xmlns=\\'http://www.w3.org/2000/svg\\' width=\\'60\\' height=\\'60\\' viewBox=\\'0 0 24 24\\' fill=\\'none\\' stroke=\\'%2394a3b8\\' stroke-width=\\'2\\' stroke-linecap=\\'round\\' stroke-linejoin=\\'round\\'><rect x=\\'3\\' y=\\'3\\' width=\\'18\\' height=\\'18\\' rx=\\'2\\' ry=\\'2\\'></rect><circle cx=\\'8.5\\' cy=\\'8.5\\' r=\\'1.5\\'></circle><polyline points=\\'21 15 16 10 5 21\\'></polyline></svg>'">
                        </a>`;
                    } else {
                        td.textContent = cellValue;
                    }
                }
                else if (isLinkField(field) && isValidUrl(cellValue)) {
                    td.innerHTML = `<a href="${cellValue}" target="_blank" class="link-cell">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
                        View Link
                    </a>`;
                }
                else {
                    td.textContent = cellValue;
                }
                
                tr.appendChild(td);
            });
            
            tableBody.appendChild(tr);
        });
    }

    // Helpers
    function isImageField(fieldName) {
        const lowerName = fieldName.toLowerCase();
        return lowerName.includes('thumb') || 
               lowerName.includes('image') || 
               lowerName === 'picture';
    }

    function isLinkField(fieldName) {
        const lowerName = fieldName.toLowerCase();
        return lowerName.includes('url') || 
               lowerName.includes('link') || 
               lowerName.includes('source') ||
               lowerName === 'file';
    }

    function isValidUrl(string) {
        try {
            new URL(string);
            return true;
        } catch (_) {
            return false;  
        }
    }
});
