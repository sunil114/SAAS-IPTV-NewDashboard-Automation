const API_CONFIG = require('../../../support/apiConfig');

describe('Add Wishlist API', () => {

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
                movieId = response.body.data.categories[0].list[0].id;

                expect(movieId).to.exist;

                cy.log(`Movie Unique ID: ${movieId}`);
            });
        });
    });

    it('should add a movie to wishlist successfully', () => {

        cy.request({
            method: 'POST',
            url: `/api/${API_CONFIG.appName}/${API_CONFIG.version}/wishlists`,
            qs: {
                type: 'movie',
                product_id: 2658
            },
            headers: {
                Authorization: `Bearer ${accessToken}`
            }
        }).then((response) => {

            // Status code validation
            expect(response.status).to.eq(200);

            // Response body validation
            expect(response.body).to.exist;

            // Print response
            cy.log(JSON.stringify(response.body));

        });

    });

});