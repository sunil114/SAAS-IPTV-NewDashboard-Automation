const API_CONFIG = require('../../../support/apiConfig');

describe('Channel Detail API', () => {

    let accessToken;
    let channelSlug;

    before(() => {
        cy.login().then((token) => {
            accessToken = token;

            // Get channels and extract first channel slug
            cy.request({
                method: 'GET',
                url: `/api/${API_CONFIG.appName}/${API_CONFIG.version}/channels`,
                headers: {
                    Authorization: `Bearer ${accessToken}`
                }
            }).then((response) => {

                expect(response.status).to.eq(200);
                expect(response.body.status).to.eq(true);
                expect(response.body.data).to.be.an('array').and.not.be.empty;

                channelSlug = response.body.data[0].slug;

                cy.log(`Channel Slug: ${channelSlug}`);
            });
        });
    });

    it('should get channel details successfully', () => {

        cy.request({
            method: 'GET',
            url: `/api/${API_CONFIG.appName}/${API_CONFIG.version}/channels/${channelSlug}/detail`,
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