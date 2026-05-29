// Running Lighthouse audit
async function runAudit() {
    const url = document.getElementById('urlInput').value.trim();
    if (!url) return alert('Please enter a URL');

    document.getElementById('loading').style.display = 'block';
    document.getElementById('auditBtn').disabled = true;
    document.getElementById('auditBtn').textContent = 'Running...';

    try {
        const response = await fetch('http://localhost:5000/audit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url })
        });

        const data = await response.json();

        if (data.error) {
            alert('Error: ' + data.error);
            return;
        }

        displayScores(data);
        loadHistory();

    } catch (error) {
        alert('Failed: ' + error.message + '. Is the server running?');
    } finally {
        document.getElementById('loading').style.display = 'none';
        document.getElementById('auditBtn').disabled = false;
        document.getElementById('auditBtn').textContent = 'Run Audit';
    }
}

// Getting the color class based on score
function getScoreClass(score) {
    if (score >= 90) return 'score-green';
    if (score >= 70) return 'score-yellow';
    if (score >= 50) return 'score-orange';
    return 'score-red';
}

// Displaying scores on the dashboard
function displayScores(data) {
    document.getElementById('scoresGrid').style.display = 'grid';

    document.getElementById('perfScore').textContent = data.performance;
    document.getElementById('perfCard').className = 'score-card ' + getScoreClass(data.performance);

    document.getElementById('a11yScore').textContent = data.accessibility;
    document.getElementById('a11yCard').className = 'score-card ' + getScoreClass(data.accessibility);

    document.getElementById('seoScore').textContent = data.seo;
    document.getElementById('seoCard').className = 'score-card ' + getScoreClass(data.seo);

    document.getElementById('bpScore').textContent = data.bestPractices;
    document.getElementById('bpCard').className = 'score-card ' + getScoreClass(data.bestPractices);
}

// Loading audit history
async function loadHistory() {
    try {
        const response = await fetch('http://localhost:5000/history');
        const audits = await response.json();

        if (audits.length === 0) {
            document.getElementById('historyContent').innerHTML = 'No audits yet. Run your first audit above.';
            return;
        }

        let html = '<table><tr><th>Date</th><th>URL</th><th>Perf</th><th>A11y</th><th>SEO</th><th>BP</th></tr>';

        audits.reverse().forEach(a => {
            const perfColor = a.performance >= 90 ? '#2ed57333' : a.performance >= 70 ? '#ffa50233' : '#ff475733';
            const perfText = a.performance >= 90 ? '#2ed573' : a.performance >= 70 ? '#ffa502' : '#ff4757';
            const a11yColor = a.accessibility >= 90 ? '#2ed57333' : a.accessibility >= 70 ? '#ffa50233' : '#ff475733';
            const a11yText = a.accessibility >= 90 ? '#2ed573' : a.accessibility >= 70 ? '#ffa502' : '#ff4757';
            const seoColor = a.seo >= 90 ? '#2ed57333' : a.seo >= 70 ? '#ffa50233' : '#ff475733';
            const seoText = a.seo >= 90 ? '#2ed573' : a.seo >= 70 ? '#ffa502' : '#ff4757';
            const bpColor = a.bestPractices >= 90 ? '#2ed57333' : a.bestPractices >= 70 ? '#ffa50233' : '#ff475733';
            const bpText = a.bestPractices >= 90 ? '#2ed573' : a.bestPractices >= 70 ? '#ffa502' : '#ff4757';

            html += `<tr>
                <td>${new Date(a.date).toLocaleDateString()}</td>
                <td style="max-width:200px;overflow:hidden;text-overflow:ellipsis;">${a.url}</td>
                <td><span class="badge" style="background:${perfColor};color:${perfText}">${a.performance}</span></td>
                <td><span class="badge" style="background:${a11yColor};color:${a11yText}">${a.accessibility}</span></td>
                <td><span class="badge" style="background:${seoColor};color:${seoText}">${a.seo}</span></td>
                <td><span class="badge" style="background:${bpColor};color:${bpText}">${a.bestPractices}</span></td>
            </tr>`;
        });

        html += '</table>';
        document.getElementById('historyContent').innerHTML = html;
    } catch (error) {
        document.getElementById('historyContent').innerHTML = 'Failed to load history.';
    }
}

// Loading history on page open
window.addEventListener('DOMContentLoaded', loadHistory);
