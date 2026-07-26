import { ImageResponse } from 'next/og';
import { fetchGitHubProfile, fetchUserRepos } from '@/lib/github';

export const runtime = 'edge';

export async function GET(req: Request, { params }: { params: Promise<{ username: string }> }) {
  try {
    const resolvedParams = await params;
    const username = resolvedParams.username;
    const profile = await fetchGitHubProfile(username);
    
    if (!profile) {
      return new Response('Not found', { status: 404 });
    }

    const repos = await fetchUserRepos(username);
    let stars = 0;
    const langs: Record<string, number> = {};
    repos.forEach(r => {
      stars += r.stargazers_count;
      if (r.language) {
        langs[r.language] = (langs[r.language] || 0) + 1;
      }
    });
    const topLang = Object.entries(langs).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Unknown';

    // Clean up name to remove potentially unsupported unicode stylized text
    const cleanName = profile.name ? profile.name.replace(/[^\x20-\x7E]/g, '') : '';

    return new ImageResponse(
      (
        <div
          style={{
            height: '100%',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: '#09090b', // Zinc 950
            backgroundImage: 'linear-gradient(135deg, #09090b 0%, #18181b 100%)',
            fontFamily: 'sans-serif',
            color: 'white',
            padding: '60px',
            justifyContent: 'space-between',
          }}
        >
          {/* Top Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <svg width="40" height="40" viewBox="0 0 24 24" fill="white">
                <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.161 22 16.416 22 12c0-5.523-4.477-10-10-10z" />
              </svg>
              <div style={{ display: 'flex', fontSize: '24px', fontWeight: 'bold', letterSpacing: '0.1em', color: '#a1a1aa' }}>
                GITHUB PROFILE
              </div>
            </div>
            <div style={{ display: 'flex', fontSize: '20px', color: '#fb923c', fontWeight: 'bold', letterSpacing: '0.05em' }}>
              @github-analyzer
            </div>
          </div>

          {/* Center Profile Info */}
          <div style={{ display: 'flex', alignItems: 'center', width: '100%', gap: '40px' }}>
            <img
              src={profile.avatar_url}
              alt="Avatar"
              width={200}
              height={200}
              style={{ 
                borderRadius: '50%', 
                border: '8px solid #27272a', // Zinc 800
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)' 
              }}
            />
            <div style={{ display: 'flex', flexDirection: 'column', flex: 1, gap: '12px' }}>
              <div style={{ display: 'flex', fontSize: '80px', fontWeight: '900', color: 'white', lineHeight: 1 }}>
                {profile.login}
              </div>
              <div style={{ display: 'flex', fontSize: '32px', color: '#a1a1aa', fontWeight: '500' }}>
                {cleanName || 'Developer'}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginTop: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', backgroundColor: '#fb923c20', padding: '12px 24px', borderRadius: '100px', border: '1px solid #fb923c40' }}>
                  <div style={{ display: 'flex', color: '#fb923c', fontWeight: 'bold', fontSize: '28px' }}>{stars}</div>
                  <div style={{ display: 'flex', color: '#fdba74', fontSize: '20px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Stars</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', backgroundColor: '#3b82f620', padding: '12px 24px', borderRadius: '100px', border: '1px solid #3b82f640' }}>
                  <div style={{ display: 'flex', color: '#3b82f6', fontWeight: 'bold', fontSize: '28px' }}>{profile.followers}</div>
                  <div style={{ display: 'flex', color: '#93c5fd', fontSize: '20px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Followers</div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Stats Row */}
          <div style={{ 
            display: 'flex', 
            width: '100%', 
            backgroundColor: '#18181b', // Zinc 900
            border: '2px solid #27272a', // Zinc 800
            borderRadius: '24px', 
            padding: '36px 56px',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', color: '#a1a1aa', fontSize: '20px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Repositories</div>
              <div style={{ display: 'flex', color: 'white', fontSize: '56px', fontWeight: 'bold' }}>{profile.public_repos}</div>
            </div>
            
            <div style={{ display: 'flex', width: '2px', height: '80px', backgroundColor: '#27272a' }} />
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', color: '#a1a1aa', fontSize: '20px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Top Language</div>
              <div style={{ display: 'flex', color: '#fb923c', fontSize: '56px', fontWeight: 'bold' }}>{topLang}</div>
            </div>
            
            <div style={{ display: 'flex', width: '2px', height: '80px', backgroundColor: '#27272a' }} />
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', color: '#a1a1aa', fontSize: '20px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Following</div>
              <div style={{ display: 'flex', color: 'white', fontSize: '56px', fontWeight: 'bold' }}>{profile.following}</div>
            </div>
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
      }
    );
  } catch (e: any) {
    return new Response(`Failed to generate image`, {
      status: 500,
    });
  }
}
