import subprocess, sys
out = sys.argv[1]
FORATA='M1.2 15H30.8A1.2 1.2 0 0 1 32 16.2V26.8A1.2 1.2 0 0 1 30.8 28H29.1C29.1 27.385 28.548 20 27.1 20C25.652 20 25.1 27.385 25.1 28H22.9C22.9 27.231 21.328 18 17.2 18C13.072 18 11.5 27.231 11.5 28H9.3C9.3 27.585 8.417 22.6 6.1 22.6C3.783 22.6 2.9 27.585 2.9 28H1.2A1.2 1.2 0 0 1 0 26.8V16.2A1.2 1.2 0 0 1 1.2 15Z'
SOPRA='M1.2 0H30.8A1.2 1.2 0 0 1 32 1.2V11.8A1.2 1.2 0 0 1 30.8 13H1.2A1.2 1.2 0 0 1 0 11.8V1.2A1.2 1.2 0 0 1 1.2 0Z'
def svg(rx, scala=1):
    g = f'<g transform="translate(24 24) scale({scala}) translate(-24 -24) translate(8 10)"><path fill="#E8A867" d="{SOPRA}"/><path fill="#F3EEE2" d="{FORATA}"/></g>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="{rx}" fill="#2A241E"/>{g}</svg>'
for nome, lato, rx, sc in [('icon-180.png',180,0,1), ('icon-192.png',192,12,1), ('icon-512.png',512,12,1), ('icon-maskable-512.png',512,0,.82)]:
    subprocess.run(['rsvg-convert','-w',str(lato),'-h',str(lato),'-o',f'{out}/{nome}'], input=svg(rx, sc).encode(), check=True)
print('icone fatte')
