"""Builds APEXIDE_FREELANCER_COM_RADAR.json (n8n import file) from src/*.js. No secrets inside: credentials are referenced by id only."""
import json, pathlib, uuid

HERE = pathlib.Path(__file__).parent
src = lambda n: (HERE / 'src' / n).read_text(encoding='utf-8')

JOBS = [3380, 1087, 1977, 2068, 36, 1658, 482, 2823, 3112, 2380, 95, 17, 69, 2050, 688, 1936]
# AI Automation, API, Automation, Chatbot, Data Processing, Google Sheets, Landing Pages, Make.com, n8n,
# Telegram API, Web Scraping, Website Design, WordPress, Zapier, Video Editing, Figma
URL = ('https://www.freelancer.com/api/projects/0.1/projects/active/?limit=30&compact=&full_description=&job_details='
       '&project_types[]=fixed&sort_field=time_updated' + ''.join(f'&jobs[]={j}' for j in JOBS))

GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent'
GEMINI_CRED = {'httpHeaderAuth': {'id': 'x5NOny4amQHKrVDN', 'name': 'Gemni api'}}
TG_CRED = {'telegramApi': {'id': '9gnhk9EmC4VHmJta', 'name': 'Telegram account 2'}}


def nid():
    return str(uuid.uuid4())


def gemini(name, field, temp, pos):
    return {
        'id': nid(), 'name': name, 'type': 'n8n-nodes-base.httpRequest', 'typeVersion': 4.2, 'position': pos,
        'parameters': {
            'method': 'POST', 'url': GEMINI_URL, 'authentication': 'genericCredentialType', 'genericAuthType': 'httpHeaderAuth',
            'sendHeaders': True, 'headerParameters': {'parameters': [{'name': 'Content-Type', 'value': 'application/json'}]},
            'sendBody': True, 'contentType': 'raw',
            'body': '={{ JSON.stringify({ contents: [{ role: "user", parts: [{ text: $json.%s }] }], generationConfig: { responseMimeType: "application/json", temperature: %s } }) }}' % (field, temp),
            'options': {'response': {'response': {}}, 'timeout': 60000},  # response format = Autodetect (JSON breaks)
        },
        'credentials': GEMINI_CRED, 'retryOnFail': True, 'maxTries': 2, 'waitBetweenTries': 1500, 'onError': 'continueRegularOutput',
    }


def code(name, file, pos):
    return {'id': nid(), 'name': name, 'type': 'n8n-nodes-base.code', 'typeVersion': 2, 'position': pos, 'parameters': {'jsCode': src(file)}}


nodes = [
    {'id': nid(), 'name': 'Every 5 Minutes', 'type': 'n8n-nodes-base.scheduleTrigger', 'typeVersion': 1.2, 'position': [0, 0],
     'parameters': {'rule': {'interval': [{'field': 'minutes', 'minutesInterval': 5}]}}},
    {'id': nid(), 'name': 'Manual Test', 'type': 'n8n-nodes-base.manualTrigger', 'typeVersion': 1, 'position': [0, 200], 'parameters': {}},
    {'id': nid(), 'name': 'Freelancer.com — Get Active Projects', 'type': 'n8n-nodes-base.httpRequest', 'typeVersion': 4.2, 'position': [240, 100],
     'parameters': {'url': URL, 'options': {'response': {'response': {'responseFormat': 'json'}}, 'timeout': 30000}},
     'retryOnFail': True, 'maxTries': 3, 'waitBetweenTries': 3000},
    code('Dedup + Price + Cap 5', '01_dedup.js', [480, 100]),
    gemini('Gemini — Specialist (fit + draft)', 'geminiPrompt', 0.4, [720, 100]),
    code('Specialist Gate (fit ≥ 70)', '02_specialist_gate.js', [960, 100]),
    gemini('Gemini — Director Review', 'directorPrompt', 0.3, [1200, 100]),
    code('Director + Daily Cap 5 + Card', '03_director_card.js', [1440, 100]),
    {'id': nid(), 'name': 'Telegram — Freelancer Card', 'type': 'n8n-nodes-base.telegram', 'typeVersion': 1.2, 'position': [1680, 100],
     'parameters': {'chatId': 'REDACTED_CHAT_ID', 'text': '={{ $json.cardText }}', 'additionalFields': {'appendAttribution': False, 'disable_web_page_preview': True}},
     'credentials': TG_CRED},
]
chain = ['Freelancer.com — Get Active Projects', 'Dedup + Price + Cap 5', 'Gemini — Specialist (fit + draft)', 'Specialist Gate (fit ≥ 70)',
         'Gemini — Director Review', 'Director + Daily Cap 5 + Card', 'Telegram — Freelancer Card']
conn = {'Every 5 Minutes': {'main': [[{'node': chain[0], 'type': 'main', 'index': 0}]]},
        'Manual Test': {'main': [[{'node': chain[0], 'type': 'main', 'index': 0}]]}}
for a, b in zip(chain, chain[1:]):
    conn[a] = {'main': [[{'node': b, 'type': 'main', 'index': 0}]]}

wf = {'name': 'APEXIDE — FREELANCER.COM RADAR', 'nodes': nodes, 'connections': conn,
      'settings': {'executionOrder': 'v1', 'timezone': 'Asia/Baku'}}
out = HERE / 'APEXIDE_FREELANCER_COM_RADAR.json'
out.write_text(json.dumps(wf, ensure_ascii=False, indent=1), encoding='utf-8')
print('written', out, len(nodes), 'nodes')
