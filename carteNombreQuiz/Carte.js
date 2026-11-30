import { Nombre } from "./Nombre.js";

export class Carte {

constructor(ecriture){

this.data = ecriture;

this.state = "idle";

this.x = 0;
this.y = 0;

this.el = document.createElement("div");

this.el.className =
"carte " +
ecriture.type + " " +
ecriture.statut;

}


/* ===============================
RENDER
=============================== */

render(mode="simple"){

this.mode = mode;

this.el.classList.remove("domino","simple");

if(mode === "domino" || mode === "dominoInput"){
this.el.classList.add("domino");
}
else{
this.el.classList.add("simple");
}


if(mode === "dominoInput"){

this.el.innerHTML = `
<div class="domino-desc">${this.data.description}</div>
<input class="domino-input-field" type="text">
`;

}

else if(mode === "domino"){

this.el.innerHTML = `
<div class="domino-desc">${this.data.description}</div>
<div class="domino-math">$$${this.data.latex}$$</div>
`;

}

else{

this.el.innerHTML =
`<div class="math">$$${this.data.latex}$$</div>`;

}

}


/* ===============================
INPUT / CORRECTION
=============================== */

renderInput(feedbackDiv, { corrigerErreur = false, onErreur = null, onJuste = null } = {}){

this.state="input";

const input = this.el.querySelector(".domino-input-field");
if(!input) return;

/* remplace le champ par une écriture (réponse juste, ou correction) */

const afficher = (latex, corrige, focusSuivant = true) => {

const span = document.createElement("span");
span.className = "domino-result" + (corrige ? " corrige" : "");
span.innerHTML = `\\(${latex}\\)`;

input.replaceWith(span);
if(corrige) this.el.classList.add("carte-corrigee");

if(window.MathJax){
MathJax.typesetPromise([span]);
}

if(!focusSuivant) return;

const next=document.querySelector(".domino-input-field");
if(next) next.focus();

};

/* erreur : en Quiz, on corrige seulement cette carte et l'exercice s'arrête ;
   en Atelier, la case reste rouge et l'élève réessaie */

const erreur = message => {

this.aEuErreur = true;

if(corrigerErreur){
this.state = "true";
feedbackDiv.textContent = `${message} — la bonne réponse est affichée sur la carte. Point perdu.`;
afficher(this.data.latex, true, false);
onErreur?.();
return;
}

this.state = "false";
feedbackDiv.textContent = `${message}. Essaie encore.`;
input.classList.add("incorrect");

};

const valider = ()=>{

if(this.state === "true" || input.disabled) return;

const txt = input.value.trim().replace(",",".");
const nb = new Nombre(txt);
const verdict = this.data.verifier(txt);

if(verdict === "invalide"){
feedbackDiv.textContent = "❓ Écriture incorrecte";
input.classList.add("incorrect");
return;
}

if(verdict === "ok"){
this.state="true";
feedbackDiv.textContent = "✅ Correct";
afficher(nb.toLatex(this.data.format,this.data.opts), false);
onJuste?.();   // le mode vérifie si toutes les cartes sont justes
return;
}

if(verdict === "forme"){
erreur(`❌ La valeur est juste, mais l'écriture demandée est : ${this.data.description.toLowerCase()}`);
return;
}

erreur("❌ Faux");

};


/* reset visuel */

input.addEventListener("input",()=>{

this.state="input";

feedbackDiv.textContent="";
input.classList.remove("correct","incorrect");

});


/* validation Enter */

input.addEventListener("keydown",e=>{

if(e.key==="Enter"){
e.preventDefault();
valider();
}

});


/* validation sortie */

input.addEventListener("blur",()=>{

if(this.state==="input" && input.value.trim()!==""){
valider();
}

});

}


/* ===============================
INSERTION DOM
=============================== */

renderInto(container,mode="simple"){

container.appendChild(this.el);

this.render(mode);

}


/* ===============================
POSITION
=============================== */

setPosition(x,y){

this.x = x;
this.y = y;

this.el.style.left = x + "px";
this.el.style.top  = y + "px";
this.el.style.transform = "translate(-50%,-50%)";

}

}