let bedFileContents;

async function main() {

    const user = await restoreSession();

    document.getElementById('loading').setAttribute('hidden', '');

    if (!user) {
        document.getElementById('auth-guest').removeAttribute('hidden');

        return;
    }

    document.getElementById('username').innerHTML = `<a href="${user.url}" target="_blank">${user.name}</a>`;
    document.getElementById('auth-user').removeAttribute('hidden');

    loadBedFile();
}

function login() {
    performLogin();
}

async function logout() {
    document.getElementById('logout-button').setAttribute('disabled', '');

    await performLogout();

    document.getElementById('auth-guest').removeAttribute('hidden');
    document.getElementById('auth-user').setAttribute('hidden', '');
    document.getElementById('logout-button').removeAttribute('disabled');
}

async function loadBedFile() {
    var fileContents = await readBedFile();
    var fileLines = fileContents.split('\n');
    for (var i = 0; i < fileLines.length; i++) {
        if (fileLines[i]) {
            var [chromosome, startPos, endPos, name] = fileLines[i].split('\t')
            appendFeatureItem(chromosome, startPos, endPos, name);
        }
    }
}

async function createFeature() {
    const chromosome = prompt('Chromosome');

    if (!chromosome)
        return;

    const startPos = prompt('Start Position');

    if (!startPos)
        return;

    const endPos = prompt('End Position');

    if (!endPos)
        return;

    const name = prompt('Name');

    if (!name)
        return;

    const feature = await performFeatureCreation(chromosome, startPos, endPos, name);

    if (!feature) {
        return;
    }

    appendFeatureItem(chromosome, startPos, endPos, name);
}

async function deleteFeature(featureName, featureElement, button) {
    button.setAttribute('disabled', '');

    await performFeatureDeletion(featureName);

    featureElement.remove();
}

function removeFeatureObject(feature) {
    document.querySelector(`li[data-id="${ feature.id }"]`).remove();
}

function appendFeatureItem(chromosome, startPos, endPos, name) {
    const featureItem = document.createElement('li');

    featureItem.dataset.id = name;

    featureItem.innerHTML = `
        <button
            type="button"
            onclick="deleteFeature('${name}', this.parentElement, this)"
        >
            Delete
        </button>
        <span>${chromosome}</span>
        <span>${startPos}</span>
        <span>${endPos}</span>
        <span>${name}</span>
    `;

    document.getElementById('features').appendChild(featureItem);
}

function getBedUrl() {
    return user.storageUrl + 'pxo99a/pxo99a.txt';
}

async function readBedFile() {

    var url = getBedUrl();

    const response = await solidClientAuthentication.fetch(url, { headers: { Accept: 'text/plain' } });

    if (!isSuccessfulStatusCode(response.status))
        throw new Error(`Failed reading document at ${url}, returned status ${response.status}`);

    const data = await response.text();

    bedFileContents = data;

    return data;

}

async function updateBedFile(contents) {
    var url = getBedUrl();
    const response = await solidClientAuthentication.fetch(getBedUrl(), {
        method: 'PUT',
        headers: { 'Content-Type': 'text/plain' },
        body: contents,
    });

    if (!isSuccessfulStatusCode(response.status))
        throw new Error(`Failed updating document at ${url}, returned status ${response.status}`);

}


async function performFeatureCreation(chromosome, startPos, endPos, name) {

    bedFileContents = bedFileContents + [chromosome, startPos, endPos, name].join('\t') + '\n'

    updateBedFile(bedFileContents);

    return true;

}

async function performFeatureDeletion(name) {

    var newBedFileContents = bedFileContents.split('\n').filter(
        function (line) { 
            return !line.includes('\t' + name + '\t') 
        }
    ).join('\n')

    updateBedFile(newBedFileContents);

    return true;

}


// ------------------------------------------------------------------

main();

window.onunhandledrejection = (error) => alert(`Error: ${error.reason?.message}`);
