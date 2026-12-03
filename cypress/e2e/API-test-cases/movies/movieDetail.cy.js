const API_CONFIG = require('../../../support/apiConfig');

describe('Movie Detail API', () => {

    let accessToken;
    let movieId;

    before(() => {
        cy.login().then((token) => {
            accessToken = token;

            // Get Home API response
            cy.request({
                method: 'GET',
                url: `/api/${API_CONFIG.appName}/${API_CONFIG.version}/home`,
                qs: {
                    type: 'movie'
                },
                headers: {
                    Authorization: `Bearer ${accessToken}`
                }
            }).then((response) => {

                expect(response.status).to.eq(200);
                expect(response.body.status).to.eq(true);

                // Extract unique_id from the first category's first movie
                movieId = response.body.data.categories[0].list[0].unique_id;

                expect(movieId).to.exist;

                cy.log(`Movie Unique ID: ${movieId}`);
            });
        });
    });

    it('should get movie details successfully', () => {

        cy.request({
            method: 'GET',
            url: `/api/${API_CONFIG.appName}/${API_CONFIG.version}/movies/${movieId}/detail`,
            headers: {
                Authorization: `Bearer ${accessToken}`
            }
        }).then((response) => {

            expect(response.status).to.eq(200);
            expect(response.body).to.exist;

            cy.log(JSON.stringify(response.body));

        });

    });

});