import React from 'react';
import { createRoot } from 'react-dom/client';
import {
  ApolloClient,
  InMemoryCache,
  ApolloProvider,
  createHttpLink,
} from '@apollo/client';
import { useOrganizationsHomeQuery } from './graphql';

// Since we don't have a real API endpoint, we will use a placeholder.
// The Apollo Client will throw an error, which we will handle gracefully.
const httpLink = createHttpLink({
  uri: 'https://modern-treasury.com/graphql', // Placeholder
});

const client = new ApolloClient({
  link: httpLink,
  cache: new InMemoryCache(),
});

function App() {
  // Using the Organizations query from the generated graphql file.
  const { data, loading, error } = useOrganizationsHomeQuery({
    variables: { first: 10 } // Fetch first 10 organizations
  });

  return (
    <main>
      <h1>Organization Viewer</h1>
      {loading && <p className="loading" aria-live="polite">Loading organizations...</p>}
      
      {/* 
        NOTE: Since the provided API endpoint is a placeholder, this error will always be displayed.
        This demonstrates proper error handling for a real-world GraphQL API integration.
      */}
      {error && <p className="error" role="alert">Error fetching data: {error.message}. This is expected as the GraphQL endpoint is a placeholder.</p>}
      
      {data && (
        <ul aria-label="List of Organizations">
          {data.organizations.edges.map(({ node }) => (
            <li key={node.id}>
               <div className="org-details">
                <span>{node.name}</span>
                <span className="org-id">ID: {node.id}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(
    <React.StrictMode>
      <ApolloProvider client={client}>
        <App />
      </ApolloProvider>
    </React.StrictMode>
  );
}