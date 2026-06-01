import {
  ApolloClient,
  InMemoryCache,
  createHttpLink,
  split,
} from '@apollo/client/core'
import { setContext } from '@apollo/client/link/context'
import { GraphQLWsLink } from '@apollo/client/link/subscriptions'
import { getMainDefinition } from '@apollo/client/utilities'
import { createClient } from 'graphql-ws'
import { getAuthToken } from '@/stores/auth'

const httpUri = import.meta.env.VITE_GRAPHQL_HTTP_URL ?? 'http://localhost:3200/graphql'
const wsUri = import.meta.env.VITE_GRAPHQL_WS_URL ?? 'ws://localhost:3200/graphql'

const httpLink = createHttpLink({
  uri: httpUri,
})

const authLink = setContext((_, { headers }) => {
  const token = getAuthToken()

  return {
    headers: {
      ...headers,
      authorization: token ? `Bearer ${token}` : '',
    },
  }
})

const wsLink = new GraphQLWsLink(
  createClient({
    url: wsUri,
    connectionParams: () => {
      const token = getAuthToken()
      return token ? { authorization: `Bearer ${token}` } : {}
    },
  }),
)

const link = split(
  ({ query }) => {
    const definition = getMainDefinition(query)
    return (
      definition.kind === 'OperationDefinition' &&
      definition.operation === 'subscription'
    )
  },
  wsLink,
  authLink.concat(httpLink),
)

export const apolloClient = new ApolloClient({
  link,
  cache: new InMemoryCache(),
  connectToDevTools: true,
})
