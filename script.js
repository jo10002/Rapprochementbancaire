// ==================== DONNÉES & ÉTAT ====================
let etat = {
    comptes: [],
    compteActif: null,
    transactionEnCours: null
};

// Couleurs des comptes
const COULEURS = {
    blue: '#3b82f6',
    green: '#22c55e',
    red: '#ef4444',
    purple: '#a855f7',
    orange: '#f97316',
    teal: '#14b8a6'
};

// ==================== INITIALISATION ====================
document.addEventListener('DOMContentLoaded', function() {
    chargerDonnees();
    definirDateDefaut();
    if (etat.comptes.length === 0) {
        creerComptesDefaut();
    }
    rendreSidebar();
    if (etat.comptes.length > 0) {
        selectionnerCompte(etat.comptes[0].id);
    }
});

function definirDateDefaut() {
    const today = new Date().toISOString().split('T')[0];
    const moisCourant = new Date().toISOString().slice(0, 7);
    document.getElementById('transaction-date').value = today;
    document.getElementById('filtre-mois').value = moisCourant;
}

function creerComptesDefaut() {
    etat.comptes = [
        {
            id: genererId(),
            nom: 'Reserve Account',
            soldeInitial: 531505,
            couleur: 'blue',
            icone: '🏦',
            transactions: [
                { id: genererId(), date: '2024-11-01', description: 'Dépôt initial', type: 'deposit', montant: 420321, categorie: 'Initial' },
                { id: genererId(), date: '2024-11-02', description: 'Dépôt secondaire', type: 'deposit', montant: 20381, categorie: 'Initial' },
                { id: genererId(), date: '2024-11-03', description: 'Retrait 1', type: 'withdrawal', montant: 50000, categorie: 'Divers' },
                { id: genererId(), date: '2024-11-04', description: 'Retrait 2', type: 'withdrawal', montant: 400000, categorie: 'Divers' },
                { id: genererId(), date: '2024-11-05', description: 'Retrait 3', type: 'withdrawal', montant: 2200, categorie: 'Divers' },
                { id: genererId(), date: '2024-11-06', description: 'Retrait 4', type: 'withdrawal', montant: 1100, categorie: 'Divers' },
                { id: genererId(), date: '2024-11-07', description: 'Salaire Comptable', type: 'withdrawal', montant: 67794, categorie: 'Salaire' },
                { id: genererId(), date: '2024-11-08', description: 'Salaire Sécurité 2', type: 'withdrawal', montant: 40000, categorie: 'Salaire' },
                { id: genererId(), date: '2024-11-09', description: 'Salaire Sécurité 1', type: 'withdrawal', montant: 47775, categorie: 'Salaire' },
                { id: genererId(), date: '2024-11-10', description: 'Frais transfer', type: 'withdrawal', montant: 4400, categorie: 'Frais' },
                { id: genererId(), date: '2024-11-11', description: 'LOYER', type: 'withdrawal', montant: 50000, categorie: 'Loyer' },
                { id: genererId(), date: '2024-11-12', description: 'Retrait divers', type: 'withdrawal', montant: 231000, categorie: 'Divers' }
            ]
        },
        {
            id: genererId(),
            nom: 'ROF Account',
            soldeInitial: 69075,
            couleur: 'green',
            icone: '💼',
            transactions: [
                { id: genererId(), date: '2024-11-01', description: 'Retrait ROF', type: 'withdrawal', montant: 50000, categorie: 'ROF' }
            ]
        }
    ];
    sauvegarderDonnees();
}

// ==================== PERSISTANCE ====================
function sauvegarderDonnees() {
    localStorage.setItem('fluxFondsData', JSON.stringify(etat.comptes));
}

function chargerDonnees() {
    const data = localStorage.getItem('fluxFondsData');
    if (data) {
        etat.comptes = JSON.parse(data);
    }
}

// ==================== UTILITAIRES ====================
function genererId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function formaterNombre(num) {
    return new Intl.NumberFormat('fr-FR').format(num);
}

function calculerSolde(compte) {
    let solde = compte.soldeInitial;
    compte.transactions.forEach(t => {
        solde += t.type === 'deposit' ? t.montant : -t.montant;
    });
    return solde;
}

function calculerTotaux(compte, transactions = null) {
    const trans = transactions || compte.transactions;
    let depots = 0, retraits = 0;
    trans.forEach(t => {
        if (t.type === 'deposit') depots += t.montant;
        else retraits += t.montant;
    });
    return { depots, retraits };
}

// ==================== MODALS ====================
function ouvrirModal(id) {
    document.getElementById(id).classList.add('active');
}

function fermerModal(id) {
    document.getElementById(id).classList.remove('active');
}

// ==================== GESTION DES COMPTES ====================
function creerNouveauCompte() {
    const nom = document.getElementById('nouveau-compte-nom').value.trim();
    const solde = parseFloat(document.getElementById('nouveau-compte-solde').value) || 0;
    const couleur = document.getElementById('nouveau-compte-couleur').value;
    const icone = document.getElementById('nouveau-compte-icon').value;

    if (!nom) {
        alert('Veuillez entrer un nom pour le compte');
        return;
    }

    const nouveauCompte = {
        id: genererId(),
        nom,
        soldeInitial: solde,
        couleur,
        icone,
        transactions: []
    };

    etat.comptes.push(nouveauCompte);
    sauvegarderDonnees();
    rendreSidebar();
    selectionnerCompte(nouveauCompte.id);
    fermerModal('modal-nouveau-compte');

    // Réinitialiser le formulaire
    document.getElementById('nouveau-compte-nom').value = '';
    document.getElementById('nouveau-compte-solde').value = '';
}

function supprimerCompte(id, event) {
    event.stopPropagation();
    const compte = etat.comptes.find(c => c.id === id);
    if (confirm(`Supprimer le compte "${compte.nom}" ?\nCette action est irréversible.`)) {
        etat.comptes = etat.comptes.filter(c => c.id !== id);
        sauvegarderDonnees();
        rendreSidebar();
        if (etat.compteActif === id) {
            if (etat.comptes.length > 0) {
                selectionnerCompte(etat.comptes[0].id);
            } else {
                afficherVue('tableau-bord');
            }
        }
    }
}

function selectionnerCompte(id) {
    etat.compteActif = id;
    rendreSidebar();
    afficherVue('compte');
    rendreCompte();
}

// ==================== NAVIGATION ====================
function afficherVue(nomVue) {
    document.querySelectorAll('.vue').forEach(v => v.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.querySelectorAll('.compte-nav-item').forEach(n => n.classList.remove('active'));

    if (nomVue === 'tableau-bord') {
        document.getElementById('vue-tableau-bord').classList.add('active');
        document.querySelector('[onclick="afficherVue(\'tableau-bord\')"]').classList.add('active');
        rendreTableauBord();
    } else if (nomVue === 'compte') {
        document.getElementById('vue-compte').classList.add('active');
        rendreCompte();
    } else if (nomVue === 'rapports') {
        document.getElementById('vue-rapports').classList.add('active');
        document.querySelector('[onclick="afficherVue(\'rapports\')"]').classList.add('active');
        rendreRapports();
    }
}

// ==================== RENDU SIDEBAR ====================
function rendreSidebar() {
    const container = document.getElementById('liste-comptes-nav');
    container.innerHTML = '';

    etat.comptes.forEach(compte => {
        const solde = calculerSolde(compte);
        const btn = document.createElement('button');
        btn.className = `compte-nav-item ${etat.compteActif === compte.id ? 'active' : ''}`;
        btn.onclick = () => selectionnerCompte(compte.id);
        btn.innerHTML = `
            <span class="compte-icon">${compte.icone}</span>
            <span class="compte-info">
                <span class="compte-nom">${compte.nom}</span>
                <span class="compte-solde">${formaterNombre(solde)}</span>
            </span>
            <button class="btn-supprimer-compte" onclick="supprimerCompte('${compte.id}', event)" title="Supprimer">🗑️</button>
        `;
        container.appendChild(btn);
    });
}

// ==================== RENDU COMPTE ====================
function rendreCompte() {
    const compte = etat.comptes.find(c => c.id === etat.compteActif);
    if (!compte) return;

    // Mise à jour de l'entête
    document.getElementById('compte-titre').textContent = `${compte.icone} ${compte.nom}`;
    document.getElementById('compte-sous-titre').textContent = `Solde initial: ${formaterNombre(compte.soldeInitial)}`;

    // Calculs
    const { depots, retraits } = calculerTotaux(compte);
    const solde = calculerSolde(compte);
    const nbTransactions = compte.transactions.length;

    // Summary
    document.getElementById('compte-summary').innerHTML = `
        <div class="summary-item">
            <div class="label">Solde Initial</div>
            <div class="value">${formaterNombre(compte.soldeInitial)}</div>
        </div>
        <div class="summary-item">
            <div class="label">Total Dépôts</div>
            <div class="value positive">${formaterNombre(depots)}</div>
        </div>
        <div class="summary-item">
            <div class="label">Total Retraits</div>
            <div class="value negative">${formaterNombre(retraits)}</div>
        </div>
        <div class="summary-item">
            <div class="label">Solde Actuel</div>
            <div class="value ${solde >= 0 ? 'positive' : 'negative'}">${formaterNombre(solde)}</div>
        </div>
        <div class="summary-item">
            <div class="label">Transactions</div>
            <div class="value">${nbTransactions}</div>
        </div>
    `;

    // Rendu du tableau
    filtrerTransactions();
}

function filtrerTransactions() {
    const compte = etat.comptes.find(c => c.id === etat.compteActif);
    if (!compte) return;

    const moisFiltre = document.getElementById('filtre-mois').value;
    const typeFiltre = document.getElementById('filtre-type').value;
    const recherche = document.getElementById('filtre-recherche').value.toLowerCase();

    let transactionsFiltrees = [...compte.transactions];

    // Filtre par mois
    if (moisFiltre) {
        transactionsFiltrees = transactionsFiltrees.filter(t => t.date.startsWith(moisFiltre));
    }

    // Filtre par type
    if (typeFiltre !== 'all') {
        transactionsFiltrees = transactionsFiltrees.filter(t => t.type === typeFiltre);
    }

    // Filtre par recherche
    if (recherche) {
        transactionsFiltrees = transactionsFiltrees.filter(t =>
            t.description.toLowerCase().includes(recherche) ||
            (t.categorie && t.categorie.toLowerCase().includes(recherche))
        );
    }

    // Tri par date
    transactionsFiltrees.sort((a, b) => new Date(a.date) - new Date(b.date));

    rendreTableau(transactionsFiltrees, compte);
}

function rendreTableau(transactions, compte) {
    const tbody = document.getElementById('transactions-tbody');
    tbody.innerHTML = '';

    let soldeCourant = compte.soldeInitial;
    let totalDepots = 0;
    let totalRetraits = 0;

    transactions.forEach((t, index) => {
        if (t.type === 'deposit') {
            soldeCourant += t.montant;
            totalDepots += t.montant;
        } else {
            soldeCourant -= t.montant;
            totalRetraits += t.montant;
        }

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${index + 1}</td>
            <td>${formaterDate(t.date)}</td>
            <td>${t.description}</td>
            <td>${t.categorie || '-'}</td>
            <td class="${t.type === 'deposit' ? 'positive' : ''}">${t.type === 'deposit' ? formaterNombre(t.montant) : ''}</td>
            <td class="${t.type === 'withdrawal' ? 'negative' : ''}">${t.type === 'withdrawal' ? formaterNombre(t.montant) : ''}</td>
            <td class="${soldeCourant >= 0 ? 'positive' : 'negative'}">${formaterNombre(soldeCourant)}</td>
            <td class="no-print">
                <button class="btn-icon edit" onclick="modifierTransaction('${t.id}')" title="Modifier">✏️</button>
                <button class="btn-icon" onclick="supprimerTransaction('${t.id}')" title="Supprimer">🗑️</button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    // Totaux
    document.getElementById('total-depots').textContent = formaterNombre(totalDepots);
    document.getElementById('total-retraits').textContent = formaterNombre(totalRetraits);
    document.getElementById('solde-final').textContent = formaterNombre(soldeCourant);
}

function formaterDate(dateStr) {
    const options = { day: '2-digit', month: '2-digit', year: 'numeric' };
    return new Date(dateStr).toLocaleDateString('fr-FR', options);
}

// ==================== GESTION TRANSACTIONS ====================
function ouvrirModalTransaction() {
    etat.transactionEnCours = null;
    document.getElementById('modal-transaction-titre').textContent = '➕ Nouvelle Transaction';
    document.getElementById('transaction-description').value = '';
    document.getElementById('transaction-type').value = 'deposit';
    document.getElementById('transaction-montant').value = '';
    document.getElementById('transaction-categorie').value = '';
    document.getElementById('transaction-date').value = new Date().toISOString().split('T')[0];
    ouvrirModal('modal-transaction');
}

function ajouterTransaction() {
    const compte = etat.comptes.find(c => c.id === etat.compteActif);
    if (!compte) return;

    const description = document.getElementById('transaction-description').value.trim();
    const type = document.getElementById('transaction-type').value;
    const montant = parseFloat(document.getElementById('transaction-montant').value);
    const date = document.getElementById('transaction-date').value;
    const categorie = document.getElementById('transaction-categorie').value.trim();

    if (!description || !montant || !date) {
        alert('Veuillez remplir tous les champs obligatoires');
        return;
    }

    if (etat.transactionEnCours) {
        // Modification
        const trans = compte.transactions.find(t => t.id === etat.transactionEnCours);
        if (trans) {
            trans.description = description;
            trans.type = type;
            trans.montant = montant;
            trans.date = date;
            trans.categorie = categorie;
        }
    } else {
        // Ajout
        compte.transactions.push({
            id: genererId(),
            date,
            description,
            type,
            montant,
            categorie
        });
    }

    sauvegarderDonnees();
    fermerModal('modal-transaction');
    rendreCompte();
    rendreSidebar();
}

function modifierTransaction(id) {
    const compte = etat.comptes.find(c => c.id === etat.compteActif);
    const trans = compte.transactions.find(t => t.id === id);
    if (!trans) return;

    etat.transactionEnCours = id;
    document.getElementById('modal-transaction-titre').textContent = '✏️ Modifier Transaction';
    document.getElementById('transaction-description').value = trans.description;
    document.getElementById('transaction-type').value = trans.type;
    document.getElementById('transaction-montant').value = trans.montant;
    document.getElementById('transaction-date').value = trans.date;
    document.getElementById('transaction-categorie').value = trans.categorie || '';
    ouvrirModal('modal-transaction');
}

function supprimerTransaction(id) {
    if (!confirm('Supprimer cette transaction ?')) return;

    const compte = etat.comptes.find(c => c.id === etat.compteActif);
    compte.transactions = compte.transactions.filter(t => t.id !== id);
    sauvegarderDonnees();
    rendreCompte();
    rendreSidebar();
}

// ==================== TABLEAU DE BORD ====================
function rendreTableauBord() {
    const container = document.getElementById('dashboard-cards');
    container.innerHTML = '';

    etat.comptes.forEach(compte => {
        const solde = calculerSolde(compte);
        const { depots, retraits } = calculerTotaux(compte);
        const card = document.createElement('div');
        card.className = `card ${compte.couleur}`;
        card.onclick = () => selectionnerCompte(compte.id);
        card.style.cursor = 'pointer';
        card.innerHTML = `
            <h3>${compte.icone} ${compte.nom}</h3>
            <div class="amount">${formaterNombre(solde)}</div>
            <div class="sub-amount">
                📥 ${formaterNombre(depots)} | 📤 ${formaterNombre(retraits)}
            </div>
            <div class="sub-amount">${compte.transactions.length} transactions</div>
        `;
        container.appendChild(card);
    });

    // Chart barres
    rendreChartBarres();
}

function rendreChartBarres() {
    const container = document.getElementById('chart-barres');
    container.innerHTML = '';

    if (etat.comptes.length === 0) return;

    const maxSolde = Math.max(...etat.comptes.map(c => Math.abs(calculerSolde(c))));

    etat.comptes.forEach(compte => {
        const solde = calculerSolde(compte);
        const hauteur = maxSolde > 0 ? (Math.abs(solde) / maxSolde) * 160 : 20;
        const barre = document.createElement('div');
        barre.className = 'chart-bar';
        barre.innerHTML = `
            <div class="bar-value">${formaterNombre(solde)}</div>
            <div class="bar" style="height: ${hauteur}px; background: ${COULEURS[compte.couleur] || '#3b82f6'}; width: 100%; max-width: 80px; border-radius: 8px 8px 0 0;"></div>
            <div class="bar-label">${compte.icone}<br>${compte.nom.substring(0, 10)}</div>
        `;
        container.appendChild(barre);
    });
}

// ==================== RAPPORTS ====================
function rendreRapports() {
    // Résumé global
    const globalContent = document.getElementById('rapport-global-content');
    let soldeTotal = 0;
    let depotsTotal = 0;
    let retraitsTotal = 0;
    let transTotal = 0;

    etat.comptes.forEach(c => {
        soldeTotal += calculerSolde(c);
        const { depots, retraits } = calculerTotaux(c);
        depotsTotal += depots;
        retraitsTotal += retraits;
        transTotal += c.transactions.length;
    });

    globalContent.innerHTML = `
        <div class="rapport-item"><span class="rapport-label">Nombre de comptes</span><span class="rapport-value">${etat.comptes.length}</span></div>
        <div class="rapport-item"><span class="rapport-label">Solde total</span><span class="rapport-value ${soldeTotal >= 0 ? 'positive' : 'negative'}">${formaterNombre(soldeTotal)}</span></div>
        <div class="rapport-item"><span class="rapport-label">Total dépôts</span><span class="rapport-value positive">${formaterNombre(depotsTotal)}</span></div>
        <div class="rapport-item"><span class="rapport-label">Total retraits</span><span class="rapport-value negative">${formaterNombre(retraitsTotal)}</span></div>
        <div class="rapport-item"><span class="rapport-label">Total transactions</span><span class="rapport-value">${transTotal}</span></div>
    `;

    // Détail par compte
    const comptesContent = document.getElementById('rapport-comptes-content');
    comptesContent.innerHTML = '';
    etat.comptes.forEach(compte => {
        const solde = calculerSolde(compte);
        const { depots, retraits } = calculerTotaux(compte);
        const div = document.createElement('div');
        div.style.marginBottom = '15px';
        div.innerHTML = `
            <div class="rapport-item" style="border-bottom: 2px solid #334155; padding-bottom: 8px;">
                <span class="rapport-label"><strong>${compte.icone} ${compte.nom}</strong></span>
                <span class="rapport-value ${solde >= 0 ? 'positive' : 'negative'}">${formaterNombre(solde)}</span>
            </div>
            <div class="rapport-item"><span class="rapport-label">Dépôts</span><span class="rapport-value positive">${formaterNombre(depots)}</span></div>
            <div class="rapport-item"><span class="rapport-label">Retraits</span><span class="rapport-value negative">${formaterNombre(retraits)}</span></div>
            <div class="rapport-item"><span class="rapport-label">Transactions</span><span class="rapport-value">${compte.transactions.length}</span></div>
        `;
        comptesContent.appendChild(div);
    });

    // Répartition par catégorie
    const catContent = document.getElementById('rapport-categorie-content');
    const categories = {};
    etat.comptes.forEach(compte => {
        compte.transactions.forEach(t => {
            const cat = t.categorie || 'Sans catégorie';
            if (!categories[cat]) categories[cat] = { depots: 0, retraits: 0, count: 0 };
            if (t.type === 'deposit') categories[cat].depots += t.montant;
            else categories[cat].retraits += t.montant;
            categories[cat].count++;
        });
    });

    catContent.innerHTML = '';
    Object.entries(categories).sort((a, b) => b[1].count - a[1].count).forEach(([cat, data]) => {
        const div = document.createElement('div');
        div.innerHTML = `
            <div class="rapport-item">
                <span class="rapport-label">${cat} (${data.count}x)</span>
                <span class="rapport-value">📥${formaterNombre(data.depots)} | 📤${formaterNombre(data.retraits)}</span>
            </div>
        `;
        catContent.appendChild(div);
    });
}

// ==================== EXPORT ====================
function exporterCompte() {
    const compte = etat.comptes.find(c => c.id === etat.compteActif);
    if (!compte) return;

    let csv = 'N°;Date;Description;Catégorie;Type;Montant;Solde\n';
    let solde = compte.soldeInitial;

    const sorted = [...compte.transactions].sort((a, b) => new Date(a.date) - new Date(b.date));
    sorted.forEach((t, i) => {
        solde += t.type === 'deposit' ? t.montant : -t.montant;
        csv += `${i + 1};${t.date};${t.description};${t.categorie || ''};${t.type === 'deposit' ? 'Dépôt' : 'Retrait'};${t.montant};${solde}\n`;
    });

    telechargerFichier(csv, `${compte.nom}_export.csv`);
}

function exporterTout() {
    etat.comptes.forEach(compte => {
        let csv = 'N°;Date;Description;Catégorie;Type;Montant;Solde\n';
        let solde = compte.soldeInitial;

        const sorted = [...compte.transactions].sort((a, b) => new Date(a.date) - new Date(b.date));
        sorted.forEach((t, i) => {
            solde += t.type === 'deposit' ? t.montant : -t.montant;
            csv += `${i + 1};${t.date};${t.description};${t.categorie || ''};${t.type === 'deposit' ? 'Dépôt' : 'Retrait'};${t.montant};${solde}\n`;
        });

        telechargerFichier(csv, `${compte.nom}_export.csv`);
    });
}

function telechargerFichier(contenu, nomFichier) {
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + contenu], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nomFichier;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// ==================== RÉINITIALISATION ====================
function reinitialiserTout() {
    if (confirm('⚠️ Êtes-vous sûr de vouloir tout supprimer ?\nToutes les données seront perdues.')) {
        if (confirm('Dernière chance ! Confirmez la suppression totale.')) {
            localStorage.removeItem('fluxFondsData');
            etat.comptes = [];
            etat.compteActif = null;
            creerComptesDefaut();
            rendreSidebar();
            if (etat.comptes.length > 0) {
                selectionnerCompte(etat.comptes[0].id);
            }
        }
    }
}