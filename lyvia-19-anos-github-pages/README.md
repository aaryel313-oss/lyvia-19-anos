# Convite Digital — Lyvia 19 Anos

Aplicação completa (Next.js App Router + Supabase + Spotify Web API) para o aniversário de 19 anos da Lyvia (09/01/2027 às 14h - Horário de Brasília).

## Como publicar gratuitamente (GitHub + Vercel)

1. Crie um repositório gratuito no GitHub e envie os arquivos desta pasta.
2. Acesse [vercel.com](https://vercel.com), entre com o GitHub e importe o repositório.
3. Na tela de configuração da Vercel, adicione as variáveis de ambiente (Environment Variables):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_SITE_URL` (coloque o domínio gerado pela Vercel, ex.: `https://lyvia-19-anos.vercel.app`)
   - *(Opcional para Spotify)* `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, `SPOTIFY_PLAYLIST_ID=1UAcPadiiIKiztEzTMKt0T`
4. Clique em **Deploy**.

## Como ativar a integração com o Spotify

1. Acesse [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard) e crie um App gratuito.
2. Nas configurações do App no Spotify, adicione em **Redirect URIs**:
   `https://SEU-DOMINIO.vercel.app/api/spotify/callback`
3. Copie o **Client ID** e o **Client Secret** e adicione nas variáveis de ambiente da Vercel (e faça Redeploy).
4. Entre no painel do site (clique em **Configurações** bem discreto no rodapé), vá na aba **Conta & Spotify** e peça para a Lyvia clicar em **Conectar Spotify da Lyvia**.
