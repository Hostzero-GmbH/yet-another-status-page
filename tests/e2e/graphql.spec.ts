import { test, expect } from '@playwright/test'

/**
 * GraphQL API
 *
 * The schema is built on the first request and fails as a whole if two types share a name,
 * which is easy to cause with a new collection or block. One query through it catches that.
 */
test.describe('GraphQL API', () => {
  test('answers a query across collections, pages and blocks', async ({ request }) => {
    const response = await request.post('/api/graphql', {
      data: {
        query: `{
          Services(limit: 1) { totalDocs }
          Maintenances(limit: 1) { totalDocs }
          Incidents(limit: 1) { totalDocs }
          Pages(limit: 20) { docs { slug layout { __typename } } }
        }`,
      },
    })
    expect(response.status()).toBe(200)

    const body = await response.json()
    expect(body.errors, JSON.stringify(body.errors)).toBeUndefined()
    expect(body.data.Services.totalDocs).toBeGreaterThanOrEqual(0)

    // Blocks have type names of their own, apart from the collections of the same name
    const types = body.data.Pages.docs.flatMap((page: { layout: Array<{ __typename: string }> }) =>
      page.layout.map((block) => block.__typename),
    )
    expect(types).toContain('ServicesBlock')
    expect(types).toContain('MaintenancesBlock')
  })
})
