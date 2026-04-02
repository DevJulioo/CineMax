import axios from 'axios'; //Instale e importe o axios para fazer requisições HTTP.

//Consumindo API e passando parâmetros dentro de uma variável.
const api = axios.create({
    //Link base para consumo da API.
    baseURL: 'https://api.themoviedb.org/3',

    //Passando os parâmetros necessários para a utilização da API.
    params: {
        //Chave da API que deve ser gerada na documentação da API na qual você está utilizando.
        api_key: '4b2a65aa99f92fcf2629b400371c24b9',
        //O idioma no qual você entende.
        language: 'pt-BR',
        include_adult: false,
    },
});
 //Exportação da função e service API, para utilizar em outros arquivos.
export default api;