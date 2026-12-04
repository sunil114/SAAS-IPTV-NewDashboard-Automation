const API_CONFIG = require('../../../support/apiConfig');

describe('Version Check API', () => {

    it('should check application version successfully', () => {

        cy.request({
            method: 'GET',
            url: `/api/${API_CONFIG.appName}/${API_CONFIG.version}/version/check`,
            headers: {
                'User-Agent': 'android'

            },
            qs: {
                'package_name': API_CONFIG.packageName,
                'version_code': API_CONFIG.versionCode
            },
            headers: {
                app: API_CONFIG.appName,
                'User-Agent': 'android'
            },
            failOnStatusCode: false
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
