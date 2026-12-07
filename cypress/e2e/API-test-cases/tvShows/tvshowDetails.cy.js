const API_CONFIG = require('../../../support/apiConfig');

describe('TV Show Detail API', () => {

    let accessToken;
    let tvShowId;

    before(() => {
        cy.login().then((token) => {
            accessToken = token;

            // Get TV Shows Home API response
            cy.request({
                method: 'GET',
                url: `/api/${API_CONFIG.appName}/${API_CONFIG.version}/home`,
                qs: {
                    type: 'tvshow'
                },
                headers: {
                    Authorization: `Bearer ${accessToken}`
                }
            }).then((response) => {

                expect(response.status).to.eq(200);
                expect(response.body.status).to.eq(true);

                // Extract unique_id from the first category's first TV show
                tvShowId = response.body.data.categories[0].list[0].unique_id;

                expect(tvShowId).to.exist;

                cy.log(`TV Show Unique ID: ${tvShowId}`);
            });
        });
    });

    it('should get TV show details successfully', () => {

        cy.request({
            method: 'GET',
            url: `/api/${API_CONFIG.appName}/${API_CONFIG.version}/tvshows/${tvShowId}/detail`,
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