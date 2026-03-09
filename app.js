let allIssues = [];


window.onload = () => {
    fetchIssues();
};

async function fetchIssues() {
    toggleLoader(true);
    try {
        const response = await fetch('https://phi-lab-server.vercel.app/api/v1/lab/issues');
        const result = await response.json();
        allIssues = result.data || []; 
        renderIssues(allIssues);
    } catch (err) { console.error(err); } 
    finally { toggleLoader(false); }
}

function renderIssues(issues) {
    const grid = document.getElementById('issues-grid');
    const countDisplay = document.getElementById('issue-count');
    grid.innerHTML = '';
    countDisplay.innerText = issues.length;

    issues.forEach(issue => {
        const isClosed = issue.status?.toLowerCase() === 'closed';
        const borderColor = isClosed ? 'border-purple-500' : 'border-green-500';
        
        const card = document.createElement('div');
        card.className = `bg-white p-5 rounded-xl border-t-4 ${borderColor} shadow-sm hover:shadow-md cursor-pointer h-full flex flex-col`;
        card.onclick = () => showIssueDetails(issue.id);
        
        card.innerHTML = `
            <div class="flex justify-between items-start mb-4">
                <span class="text-[10px] font-bold px-2 py-1 rounded bg-red-100 text-red-600 uppercase">${issue.priority}</span>
                <span class="text-slate-400 text-[10px]">${issue.createdAt.split('T')[0]}</span>
            </div>
            <h3 class="font-bold text-slate-800 text-sm mb-2">${issue.title}</h3>
            <p class="text-xs text-slate-500 line-clamp-3 mb-4">${issue.description}</p>
            <div class="flex flex-wrap gap-1 mb-6">
                ${issue.labels?.map(l => `<span class="bg-amber-50 text-amber-700 text-[9px] font-bold px-2 py-0.5 rounded border border-amber-100 uppercase">${l}</span>`).join('') || ''}
            </div>
            <div class="mt-auto pt-4 border-t border-slate-50">
                <p class="text-[10px] text-slate-400">#${issue.id} by <span class="font-bold text-slate-600">${issue.author}</span></p>
            </div>
        `;
        grid.appendChild(card);
    });
}

async function handleSearch() {
    const query = document.getElementById('search-input').value.trim();
    if(!query) return fetchIssues();
    toggleLoader(true);
    try {
        const response = await fetch(`https://phi-lab-server.vercel.app/api/v1/lab/issues/search?q=${query}`);
        const result = await response.json();
        renderIssues(result.data || []);
    } catch (err) { console.error(err); } 
    finally { toggleLoader(false); }
}

async function showIssueDetails(id) {
    try {
        const response = await fetch(`https://phi-lab-server.vercel.app/api/v1/lab/issue/${id}`);
        const result = await response.json();
        const issue = result.data;
        
        const content = document.getElementById('modal-content');
        content.innerHTML = `
            <div class="flex items-center gap-3 mb-4">
                <span class="px-3 py-1 rounded-full text-[10px] font-bold text-white uppercase ${issue.status === 'open' ? 'bg-green-500' : 'bg-purple-600'}">
                    ${issue.status}ed
                </span>
                <span class="text-slate-400 text-xs">#${issue.id} by <b>${issue.author}</b></span>
            </div>
            <h2 class="text-2xl font-bold text-slate-900 mb-4">${issue.title}</h2>
            <div class="bg-slate-50 rounded-xl p-6 mb-8 text-slate-600 text-sm">${issue.description}</div>
            <button onclick="closeModal()" class="w-full bg-indigo-600 text-white py-2 rounded-lg font-bold">Close Details</button>
        `;
        document.getElementById('modal').classList.replace('hidden', 'flex');
    } catch (err) { console.error(err); }
}

function filterData(status) {
    ['all', 'open', 'closed'].forEach(s => {
        const btn = document.getElementById(`btn-${s}`);
        btn.className = (s === status) ? "px-6 py-2 rounded-lg font-bold bg-indigo-600 text-white" : "px-6 py-2 rounded-lg font-bold bg-white text-slate-600 border";
    });
    if(status === 'all') renderIssues(allIssues);
    else renderIssues(allIssues.filter(i => i.status?.toLowerCase() === status));
}

function closeModal() {
    document.getElementById('modal').classList.replace('flex', 'hidden');
}

function toggleLoader(show) {
    const loader = document.getElementById('loader-container');
    const grid = document.getElementById('issues-grid');
    loader.style.display = show ? 'flex' : 'none';
    grid.style.display = show ? 'none' : 'grid';
}

document.getElementById('search-input').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSearch();
});