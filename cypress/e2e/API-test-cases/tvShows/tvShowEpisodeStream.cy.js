const API_CONFIG = require('../../../support/apiConfig');

describe('TV Show Episode Stream API', () => {

    let accessToken;
    let tvShowId;
    let episodeId;

    before(() => {
        cy.login().then((token) => {
            accessToken = token;

            // Step 1: Get TV Shows Home API response
            cy.request({
                method: 'GET',
                url: `/api/${API_CONFIG.appName}/${API_CONFIG.version}/home`,
                qs: {
                    type: 'tvshow'
                },
                headers: {
                    Authorization: `Bearer ${accessToken}`
                }
            }).then((homeResponse) => {

                expect(homeResponse.status).to.eq(200);
                expect(homeResponse.body.status).to.eq(true);

                // Extract TV show unique_id from first category's first item
                tvShowId = homeResponse.body.data.categories[0].list[0].unique_id;

                expect(tvShowId).to.exist;

                cy.log(`TV Show Unique ID: ${tvShowId}`);

                // Step 2: Get TV Show Detail API response
                return cy.request({
                    method: 'GET',
                    url: `/api/${API_CONFIG.appName}/${API_CONFIG.version}/tvshows/${tvShowId}/detail`,
                    headers: {
                        Authorization: `Bearer ${accessToken}`
                    }
                });

            }).then((detailResponse) => {

                expect(detailResponse.status).to.eq(200);
                expect(detailResponse.body.status).to.eq(true);

                // Extract episode unique_id from first season's first episode
                episodeId = detailResponse.body.data.seasons[0].episodes[0].unique_id;

                expect(episodeId).to.exist;

                cy.log(`Episode Unique ID: ${episodeId}`);

            });
        });
    });

    it('should get TV show episode stream successfully', () => {

        // Step 3: Get Episode Stream API response
        cy.request({
            method: 'GET',
            url: `/api/${API_CONFIG.appName}/${API_CONFIG.version}/tvshows/episodes/${episodeId}/stream`,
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