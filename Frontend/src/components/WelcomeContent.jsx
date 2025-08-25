import React from 'react';

const WelcomeContent = () => {
  return (
    <section className="self-start mt-20  text-3xl  max-md:mt-0 max-md:max-w-full">
      <h1 className=" -mt-40   mb-10">Bienvenue !</h1>
      <h2 className="font-normal text-xl mb-4">Cette plateforme vous permettra de :</h2>
      <ol className="list-decimal text-2xl list-inside space-y-2 mb-4 ">
        <li>Coordonner entre les parties prenantes</li>
        <li>Organiser et suivre l'évolution des projets</li>
        <li>Centraliser les données de validation</li>
        <li>Générer automatiquement les KPI</li>
      </ol>
    </section>
  );
};

export default WelcomeContent;
