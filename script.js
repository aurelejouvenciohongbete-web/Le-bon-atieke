
/* =================================================
   ATIEKE À LA BÉNINOISE
   JAVASCRIPT PRINCIPAL
================================================= */


/* =================================================
   1. INITIALISATION
================================================= */

console.log("Bienvenue sur ATIEKE À LA BÉNINOISE !");


/* =================================================
   2. SÉLECTION DES ÉLÉMENTS HTML
================================================= */

const menu = document.querySelector(".menu");

const menuPlats = document.querySelector(".menu-plats");

const cartesPlats = document.querySelectorAll(".plat");


if (!menu || !menuPlats || cartesPlats.length === 0) {

    console.error("Erreur : le menu des plats est introuvable.");

} else {


    /* =================================================
       3. RÉCUPÉRATION DES PLATS
    ================================================= */

    const plats = Array.from(cartesPlats).map(function (carte, index) {

        const nom = carte.querySelector("h3").textContent.trim();

        const textePrix = carte.querySelector("p").textContent;

        const prix = Number(textePrix.replace(/[^\d]/g, ""));

        if (!nom || !Number.isFinite(prix) || prix <= 0) {

            throw new Error("Informations incorrectes : " + nom);

        }

        return {
            id: index + 1,
            nom: nom,
            prix: prix,
            element: carte
        };

    });


    /* =================================================
       4. FORMATAGE DES PRIX
    ================================================= */

    function formaterPrix(prix) {

        return prix.toLocaleString("fr-FR") + " FCFA";

    }


    /* =================================================
       5. RECHERCHE DES PLATS
    ================================================= */

    const recherche = document.createElement("input");

    recherche.type = "search";

    recherche.placeholder = "Rechercher un plat...";

    recherche.setAttribute("aria-label", "Rechercher un plat");

    menu.insertBefore(recherche, menuPlats);


    recherche.addEventListener("input", function () {

        const terme = recherche.value.trim().toLowerCase();

        plats.forEach(function (plat) {

            const resultat = plat.nom.toLowerCase().includes(terme);

            plat.element.hidden = !resultat;

        });

    });


    /* =================================================
       6. CRÉATION DES BOUTONS COMMANDER
    ================================================= */

    plats.forEach(function (plat) {

        const bouton = document.createElement("button");

        bouton.type = "button";

        bouton.textContent = "Commander";

        bouton.addEventListener("click", function () {

            ajouterAuPanier(plat.id);

        });

        plat.element.appendChild(bouton);

    });


    /* =================================================
       7. CRÉATION DU PANIER
    ================================================= */

    const panierSection = document.createElement("section");

    panierSection.className = "panier";

    panierSection.innerHTML = `
    <h2>Mon panier</h2>

    <div class="panier-contenu"></div>

    <p class="panier-total">Total : 0 FCFA</p>

    <button type="button" class="vider-panier">
        Vider le panier
    </button>

    <button type="button" class="commander-panier">
        Passer la commande
    </button>
`;

    menu.appendChild(panierSection);


    const panierContenu = panierSection.querySelector(".panier-contenu");

    const panierTotal = panierSection.querySelector(".panier-total");

    const boutonVider = panierSection.querySelector(".vider-panier");

    const boutonCommander = panierSection.querySelector(".commander-panier");


    /* =================================================
       8. SAUVEGARDE DU PANIER
    ================================================= */

    const CLE_PANIER = "atieke_panier";

    let panier = [];

    try {

        const donnees = JSON.parse(localStorage.getItem(CLE_PANIER));

        if (Array.isArray(donnees)) {

            panier = donnees.filter(function (article) {

                return plats.some(function (plat) {

                    return plat.id === article.id;

                }) &&
                    Number.isSafeInteger(article.quantite) &&
                    article.quantite > 0;

            });

        }

    } catch (erreur) {

        console.error("Erreur de récupération du panier :", erreur);

        panier = [];

    }


    function sauvegarderPanier() {

        try {

            localStorage.setItem(CLE_PANIER, JSON.stringify(panier));

        } catch (erreur) {

            console.error("Erreur de sauvegarde :", erreur);

            alert("Impossible de sauvegarder le panier.");

        }

    }


    /* =================================================
       9. AJOUTER UN PLAT AU PANIER
    ================================================= */

    function ajouterAuPanier(id) {

        const article = panier.find(function (element) {

            return element.id === id;

        });


        if (article) {

            article.quantite++;

        } else {

            panier.push({

                id: id,

                quantite: 1

            });

        }


        sauvegarderPanier();

        afficherPanier();

        console.log("Plat ajouté au panier.");

    }


    /* =================================================
       10. MODIFIER LES QUANTITÉS
    ================================================= */

    function modifierQuantite(id, variation) {

        const article = panier.find(function (element) {

            return element.id === id;

        });


        if (!article) return;


        article.quantite += variation;


        if (article.quantite <= 0) {

            supprimerDuPanier(id);

            return;

        }


        sauvegarderPanier();

        afficherPanier();

    }


    /* =================================================
       11. SUPPRIMER UN PLAT
    ================================================= */

    function supprimerDuPanier(id) {

        panier = panier.filter(function (article) {

            return article.id !== id;

        });


        sauvegarderPanier();

        afficherPanier();

    }


    /* =================================================
       12. CALCULER LE MONTANT TOTAL
    ================================================= */

    function calculerTotal() {

        return panier.reduce(function (total, article) {

            const plat = plats.find(function (element) {

                return element.id === article.id;

            });

            return total + (plat.prix * article.quantite);

        }, 0);

    }


    /* =================================================
       13. AFFICHER LE PANIER
    ================================================= */

    function afficherPanier() {

        panierContenu.replaceChildren();


        if (panier.length === 0) {

            const message = document.createElement("p");

            message.textContent = "Votre panier est vide.";

            panierContenu.appendChild(message);

        }


        panier.forEach(function (article) {

            const plat = plats.find(function (element) {

                return element.id === article.id;

            });

            if (!plat) return;


            const ligne = document.createElement("div");

            ligne.className = "panier-article";


            const nom = document.createElement("h3");

            nom.textContent = plat.nom;


            const prix = document.createElement("p");

            prix.textContent = "Prix unitaire : " + formaterPrix(plat.prix);


            const quantite = document.createElement("p");

            quantite.textContent = "Quantité : " + article.quantite;


            const sousTotal = document.createElement("p");

            sousTotal.textContent =
                "Sous-total : " +
                formaterPrix(plat.prix * article.quantite);


            const diminuer = document.createElement("button");

            diminuer.type = "button";

            diminuer.textContent = "-";

            diminuer.addEventListener("click", function () {

                modifierQuantite(article.id, -1);

            });


            const augmenter = document.createElement("button");

            augmenter.type = "button";

            augmenter.textContent = "+";

            augmenter.addEventListener("click", function () {

                modifierQuantite(article.id, 1);

            });


            const supprimer = document.createElement("button");

            supprimer.type = "button";

            supprimer.textContent = "Supprimer";

            supprimer.addEventListener("click", function () {

                supprimerDuPanier(article.id);

            });


            ligne.append(
                nom,
                prix,
                quantite,
                sousTotal,
                diminuer,
                augmenter,
                supprimer
            );


            panierContenu.appendChild(ligne);

        });


        panierTotal.textContent = "Total : " + formaterPrix(calculerTotal());


        boutonCommander.disabled = panier.length === 0;

        boutonVider.disabled = panier.length === 0;

    }


    /* =================================================
       14. VIDER LE PANIER
    ================================================= */

    boutonVider.addEventListener("click", function () {

        if (panier.length === 0) return;


        const confirmation = confirm(
            "Voulez-vous vraiment vider votre panier ?"
        );


        if (confirmation) {

            panier = [];

            sauvegarderPanier();

            afficherPanier();

        }

    });


    /* =================================================
       15. CRÉATION DU FORMULAIRE CLIENT
    ================================================= */

    const formulaireSection = document.createElement("section");

    formulaireSection.className = "formulaire-commande";

    formulaireSection.hidden = true;


    formulaireSection.innerHTML = `
    <h2>Informations du client</h2>

    <form class="formulaire-client">

        <label for="nom-client">Nom complet</label>

        <input
            type="text"
            id="nom-client"
            name="nom"
            autocomplete="name"
            required
        >

        <label for="adresse-client">Adresse de livraison</label>

        <textarea
            id="adresse-client"
            name="adresse"
            autocomplete="street-address"
            required
        ></textarea>

        <button type="submit">
            Confirmer ma commande
        </button>

        <button type="button" class="annuler-commande">
            Annuler
        </button>

    </form>
`;


    menu.appendChild(formulaireSection);


    const formulaire = formulaireSection.querySelector(".formulaire-client");

    const boutonAnnuler = formulaireSection.querySelector(".annuler-commande");


    /* =================================================
       16. OUVRIR LE FORMULAIRE
    ================================================= */

    boutonCommander.addEventListener("click", function () {

        if (panier.length === 0) return;

        formulaireSection.hidden = false;

        formulaireSection.scrollIntoView({

            behavior: "smooth",

            block: "start"

        });

    });


    /* =================================================
       17. ANNULER LA COMMANDE
    ================================================= */

    boutonAnnuler.addEventListener("click", function () {

        formulaire.reset();

        formulaireSection.hidden = true;

    });


    /* =================================================
       18. TRAITEMENT DU FORMULAIRE
    ================================================= */

    formulaire.addEventListener("submit", function (evenement) {

        evenement.preventDefault();


        if (panier.length === 0) {

            alert("Votre panier est vide.");

            return;

        }


        const nomClient = formulaire.elements.nom.value.trim();

        const adresse = formulaire.elements.adresse.value.trim();


        if (!nomClient || !adresse) {

            alert("Veuillez remplir tous les champs.");

            return;

        }


        /* ==========================================
           19. PRÉPARATION DU RÉCAPITULATIF
        ========================================== */

        const total = calculerTotal();

        let recapitulatif = "";


        panier.forEach(function (article) {

            const plat = plats.find(function (element) {

                return element.id === article.id;

            });


            recapitulatif +=

                "\n- " + plat.nom +

                "\nQuantité : " + article.quantite +

                "\nSous-total : " +

                formaterPrix(plat.prix * article.quantite) +

                "\n";

        });


        const message =

            "COMMANDE - ATIEKE À LA BÉNINOISE" +

            "\n\nClient : " + nomClient +

            "\nAdresse : " + adresse +

            "\n\nDétails de la commande :" +

            recapitulatif +

            "\nMontant total : " + formaterPrix(total);


        /* ==========================================
           20. CONFIRMATION FINALE
        ========================================== */

        const confirmation = confirm(

            "VÉRIFICATION DE VOTRE COMMANDE" +

            "\n\nClient : " + nomClient +

            "\nAdresse : " + adresse +

            "\n\nArticles :" + recapitulatif +

            "\nTotal : " + formaterPrix(total) +

            "\n\nConfirmez-vous votre commande ?"

        );


        if (!confirmation) return;


        /* ==========================================
           21. AFFICHAGE DE LA CONFIRMATION
        ========================================== */

        const resultat = document.createElement("section");

        resultat.className = "confirmation-commande";


        const titre = document.createElement("h2");

        titre.textContent = "Commande confirmée";


        const details = document.createElement("pre");

        details.textContent = message;


        const information = document.createElement("p");

        information.textContent =
            "Votre commande a été confirmée sur cette page. " +
            "Elle n'a pas encore été transmise au restaurateur.";


        resultat.append(titre, details, information);

        formulaireSection.replaceChildren(resultat);


        console.log("Récapitulatif de commande :", {

            client: nomClient,

            adresse: adresse,

            articles: panier,

            montantTotal: total

        });

    });


    /* =================================================
       22. AFFICHAGE INITIAL
    ================================================= */

    afficherPanier();

    console.log("Le système de commande est opérationnel.");

}
